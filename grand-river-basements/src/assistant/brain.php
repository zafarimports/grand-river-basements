<?php
/**
 * The assistant's brain: decides every reply. Pure PHP (no WordPress calls), so it runs in
 * tests/run.php without WordPress.
 *
 * Rules decide; Jev only picks. Order, cheapest and safest first:
 *   1. emergency words  → "call 911"           (never waits for any AI)
 *   2. "talk to a person" → the contact form
 *   3. hello / thanks
 *   4. a tapped button (exact topic label)       → that topic
 *   5. keywords from config/business.php         → the best topic
 *   6. an owner answer whose question matches   → that answer
 *   7. TypeSafe Jev picks a topic or owner answer (only when 5 and 6 found nothing, or tied)
 *   8. nothing fits → say so, offer the contact form, log the question for the owner
 * Every answer is the business's own text, word for word.
 */

defined('ABSPATH') || defined('WA_TESTING') || exit;

final class WA_Brain
{
    /** Jev must be at least this sure before its pick is used. */
    const JEV_MIN = 0.5;
    const JEV_EMERGENCY = 0.9;
    const JEV_PERSON = 0.8;

    /** @var array */
    private $config;
    /** @var array<int, array{q: string, a: string}> */
    private $ownerAnswers;
    /** @var callable|null fn(string $message, array $criteria): ?array */
    private $jev;

    public function __construct(array $config, array $ownerAnswers = [], ?callable $jev = null)
    {
        $this->config = $config;
        $this->ownerAnswers = array_values(array_filter($ownerAnswers, static function ($x) {
            return is_array($x) && trim((string) ($x['q'] ?? '')) !== '' && trim((string) ($x['a'] ?? '')) !== '';
        }));
        $this->jev = $jev;
    }

    public function reply(string $message): array
    {
        $text = self::clean($message);
        if ($text === '') {
            return $this->greeting();
        }

        if (self::isEmergency($text)) {
            return $this->out('emergency', $this->config['emergency'], ['chips' => [$this->config['person_chip']]]);
        }
        if (self::wantsPerson($text) || $this->same($text, $this->config['person_chip'])) {
            return $this->out('person', $this->config['person_reply'], ['form' => 'contact', 'chips' => []]);
        }
        if (preg_match('/^(hi|hello|hey|hiya|good (morning|afternoon|evening)|bonjour|salut)\b[\s!.,]*$/u', $text)) {
            return $this->greeting();
        }
        if (preg_match('/^(thanks|thank you|thx|ty|merci|great|ok|okay|perfect)\b[\s!.,]*$/u', $text)) {
            return $this->out('thanks', 'You’re welcome! Anything else I can help with?', ['chips' => $this->startChips()]);
        }

        // A tapped button sends its label: answer that topic directly.
        foreach ($this->topics() as $key => $t) {
            if ($this->same($text, $t['label'])) {
                return $this->topicReply($key, 'button');
            }
        }

        $scores = $this->keywordScores($text);
        $owner = $this->ownerMatch($text);
        $best = $scores ? max($scores) : 0;
        $tied = array_keys(array_filter($scores, static function ($s) use ($best) { return $s === $best && $best > 0; }));

        if (count($tied) === 1 && $owner === null) {
            return $this->topicReply($tied[0], 'keywords');
        }
        if ($owner !== null && !$tied) {
            return $this->ownerReply($owner, 'match');
        }

        // Nothing clear: ask Jev (one call answers the topic, emergency and "wants a person").
        $pick = $this->askJev($text);
        if ($pick !== null) {
            if (($pick['emergency'] ?? 0) >= self::JEV_EMERGENCY) {
                return $this->out('emergency', $this->config['emergency'], ['chips' => [$this->config['person_chip']], 'via' => 'jev']);
            }
            if (($pick['person'] ?? 0) >= self::JEV_PERSON && !$tied) {
                return $this->out('person', $this->config['person_reply'], ['form' => 'contact', 'chips' => [], 'via' => 'jev']);
            }
            $choice = (string) ($pick['choice'] ?? '');
            if (($pick['probability'] ?? 0) >= self::JEV_MIN) {
                if (isset($this->topics()[$choice]) && (!$tied || in_array($choice, $tied, true))) {
                    return $this->topicReply($choice, 'jev');
                }
                if (preg_match('/^owner_(\d+)$/', $choice, $m) && isset($this->ownerAnswers[(int) $m[1]]) && !$tied) {
                    return $this->ownerReply((int) $m[1], 'jev');
                }
            }
        }
        // Keywords tied and Jev couldn't settle it: the first tied topic in config order.
        if ($tied) {
            return $this->topicReply($tied[0], 'keywords');
        }
        if ($owner !== null) {
            return $this->ownerReply($owner, 'match');
        }
        return $this->out('fallback', $this->config['fallback'], ['form' => 'contact', 'chips' => $this->startChips(), 'missed' => true]);
    }

    /** The choices Jev is given: every topic, every owner answer, and "none". */
    public function jevCriteria(): array
    {
        $c = [];
        foreach ($this->topics() as $key => $t) {
            $c[$key] = $t['about'] ?? $t['label'];
        }
        foreach ($this->ownerAnswers as $i => $x) {
            $c['owner_' . $i] = 'A question like: ' . mb_substr($x['q'], 0, 200);
        }
        $c['none'] = 'Something else, unclear, or not a question about this business';
        return $c;
    }

    // ── helpers ──────────────────────────────────────────────────────────────

    public static function clean(string $s): string
    {
        $s = mb_strtolower(trim(mb_substr($s, 0, 500)));
        $s = str_replace(['’', '‘'], "'", $s);
        return (string) preg_replace('/\s+/u', ' ', $s);
    }

    public static function isEmergency(string $t): bool
    {
        return (bool) preg_match("/\b(911|emergency|ambulance|bleeding (a lot|badly|heavily)|badly (hurt|injured|cut)|can't breathe|cannot breathe|not breathing|unconscious|passed out|poison(ed|ing)?|overdose|suicid|kill (my|him|her)self)\b/u", $t);
    }

    public static function wantsPerson(string $t): bool
    {
        return (bool) preg_match("/\b((talk|speak|chat)( to| with)( a| the)? (person|human|someone|somebody|real person|staff|owner|team|instructor)|call me|contact me|email me|reach me|call you|your (phone|number|email)|phone number|contact (you|info|information|details))\b/u", $t);
    }

    private function same(string $text, string $label): bool
    {
        return $text === self::clean($label);
    }

    private function topics(): array
    {
        return is_array($this->config['topics'] ?? null) ? $this->config['topics'] : [];
    }

    /**
     * Topic key → score: 10 per keyword found, plus 1 per word in those keywords (so "birthday" + "party"
     * beats "how much", and a longer phrase wins a tie). Only topics that matched.
     */
    private function keywordScores(string $text): array
    {
        $scores = [];
        foreach ($this->topics() as $key => $t) {
            $score = 0;
            foreach ((array) ($t['keywords'] ?? []) as $kw) {
                $kw = self::clean((string) $kw);
                if ($kw === '') {
                    continue;
                }
                // Start of a word (so "allerg" finds "allergies"); symbols like "$" match anywhere.
                $pattern = preg_match('/^\w/u', $kw)
                    ? '/(?<![\p{L}\p{N}])' . preg_quote($kw, '/') . '/u'
                    : '/' . preg_quote($kw, '/') . '/u';
                if (preg_match($pattern, $text)) {
                    $score += 10 + substr_count($kw, ' ') + 1;
                }
            }
            if ($score > 0) {
                $scores[$key] = $score;
            }
        }
        return $scores;
    }

    /** An owner answer whose question shares most of its meaningful words with the message. */
    private function ownerMatch(string $text): ?int
    {
        $words = self::words($text);
        if (!$words) {
            return null;
        }
        $best = null;
        $bestShare = 0.0;
        foreach ($this->ownerAnswers as $i => $x) {
            $q = self::words(self::clean($x['q']));
            if (!$q) {
                continue;
            }
            $share = count(array_intersect($q, $words)) / count($q);
            if ($share > $bestShare) {
                $bestShare = $share;
                $best = $i;
            }
        }
        return $bestShare >= 0.6 ? $best : null;
    }

    private static function words(string $text): array
    {
        static $stop = ['a', 'an', 'the', 'is', 'are', 'do', 'does', 'you', 'your', 'i', 'my', 'we', 'our', 'can', 'to', 'of', 'for', 'in', 'on', 'at', 'it', 'and', 'or', 'what', 'how', 'is', 'there', 'any', 'me', 'be', 'with'];
        preg_match_all('/[\p{L}\p{N}$+]+/u', $text, $m);
        return array_values(array_unique(array_diff($m[0], $stop)));
    }

    private function askJev(string $text): ?array
    {
        if (!$this->jev) {
            return null;
        }
        try {
            $r = call_user_func($this->jev, $text, $this->jevCriteria());
            return is_array($r) ? $r : null;
        } catch (\Throwable $e) {
            return null;
        }
    }

    private function startChips(): array
    {
        $chips = array_values(array_filter((array) ($this->config['start_chips'] ?? [])));
        $chips[] = $this->config['person_chip'];
        return array_slice($chips, 0, 5);
    }

    private function greeting(): array
    {
        return $this->out('greeting', $this->config['greeting'], ['chips' => $this->startChips()]);
    }

    private function topicReply(string $key, string $via): array
    {
        $t = $this->topics()[$key];
        $chips = array_slice(array_values(array_filter((array) ($t['next'] ?? []), function ($l) use ($t) {
            return $l !== $t['label'];
        })), 0, 3);
        if (!in_array($this->config['person_chip'], $chips, true)) {
            $chips[] = $this->config['person_chip'];
        }
        return $this->out('topic', $t['answer'], ['topic' => $key, 'chips' => $chips, 'links' => self::safeLinks($t['links'] ?? []), 'via' => $via]);
    }

    private function ownerReply(int $i, string $via): array
    {
        return $this->out('owner', $this->ownerAnswers[$i]['a'], ['topic' => 'owner_' . $i, 'chips' => $this->startChips(), 'via' => $via]);
    }

    /** Only https links (and site-relative paths) ever reach the page. */
    public static function safeLinks($links): array
    {
        $out = [];
        foreach ((array) $links as $l) {
            if (!is_array($l) || count($l) < 2) {
                continue;
            }
            $url = (string) $l[1];
            if (preg_match('#^(https://|/)[^\s"<>]*$#', $url)) {
                $out[] = ['label' => (string) $l[0], 'url' => $url];
            }
        }
        return array_slice($out, 0, 3);
    }

    private function out(string $route, string $answer, array $extra = []): array
    {
        return array_merge([
            'route'  => $route,
            'answer' => $answer,
            'topic'  => null,
            'chips'  => [],
            'links'  => [],
            'form'   => null,
            'missed' => false,
            'via'    => 'rules',
        ], $extra);
    }
}
