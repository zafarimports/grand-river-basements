<?php
/**
 * TypeSafe Jev (https://typesafe.ai), the same API canclinics.ca uses.
 *
 *   POST https://api.typesafe.ai/v1/systemone
 *   Authorization: Bearer <TypeSafe API key>      (never in code: WordPress settings or wp-config.php)
 *   { "model": "jev-latest", "state": "<text to judge>", "questions": { "<name>": { "type": ..., ... } } }
 *
 * Question types used here:
 *   choice → { "type": "choice", "instructions": "...", "criteria": { "<key>": "<description>", ... } }
 *            answer: answers.<name>.probabilities = { "<key>": 0.0–1.0, ... }
 *   noul   → { "type": "noul", "instructions": "<a statement>" }   (how likely the statement is true)
 *            answer: answers.<name>.noul = 0.0–1.0
 * One call answers all questions. Jev picks; it never writes text. Cost is tiny (about $0.04 per
 * million tokens at the time of writing); a chat message is a few hundred tokens.
 *
 * build() and read() are pure (tests/run.php). ask() takes the HTTP function, so WordPress passes
 * wp_remote_post and tests pass a stub.
 */

defined('ABSPATH') || defined('WA_TESTING') || exit;

final class WA_Jev
{
    const URL = 'https://api.typesafe.ai/v1/systemone';
    const MODEL = 'jev-latest';
    const TIMEOUT = 6;

    /** The request body for one chat message. */
    public static function build(string $message, array $criteria, array $config): array
    {
        $business = (string) ($config['business'] ?? 'this business');
        return [
            'model' => self::MODEL,
            'state' => "Business: " . (string) ($config['description'] ?? $business) . "\nA visitor typed this into the chat on the website: \"" . mb_substr($message, 0, 500) . '"',
            'questions' => [
                'topic' => [
                    'type' => 'choice',
                    'instructions' => "Which of these topics is the visitor asking about? Pick \"none\" if it is something else or unclear.",
                    'criteria' => $criteria,
                ],
                'emergency' => [
                    'type' => 'noul',
                    'instructions' => 'The visitor describes an emergency happening right now: someone is badly hurt, in danger, or needs 911.',
                ],
                'person' => [
                    'type' => 'noul',
                    'instructions' => "The visitor wants to talk to, or hear back from, a real person at {$business}.",
                ],
            ],
        ];
    }

    /** Jev's reply → ['choice' => key, 'probability' => p, 'emergency' => p, 'person' => p], or null. */
    public static function read($data): ?array
    {
        $probs = $data['answers']['topic']['probabilities'] ?? null;
        if (!is_array($probs) || !$probs) {
            return null;
        }
        $choice = null;
        $best = -1.0;
        foreach ($probs as $k => $p) {
            $p = is_numeric($p) ? (float) $p : 0.0;
            if ($p > $best) {
                $best = $p;
                $choice = (string) $k;
            }
        }
        $num = static function ($v) { return is_numeric($v) ? max(0.0, min(1.0, (float) $v)) : 0.0; };
        return [
            'choice'      => $choice,
            'probability' => max(0.0, min(1.0, $best)),
            'emergency'   => $num($data['answers']['emergency']['noul'] ?? 0),
            'person'      => $num($data['answers']['person']['noul'] ?? 0),
        ];
    }

    /**
     * One Jev call. $post(string $url, array $headers, string $body, int $timeout): array{code: int, body: string}.
     * Null on any failure (no key, timeout, bad reply): the brain then falls back to its rules.
     */
    public static function ask(string $key, string $message, array $criteria, array $config, callable $post): ?array
    {
        if (trim($key) === '') {
            return null;
        }
        $body = json_encode(self::build($message, $criteria, $config));
        if ($body === false) {
            return null;
        }
        try {
            $res = $post(self::URL, ['Authorization' => 'Bearer ' . trim($key), 'Content-Type' => 'application/json'], $body, self::TIMEOUT);
        } catch (\Throwable $e) {
            return null;
        }
        if (!is_array($res) || (int) ($res['code'] ?? 0) !== 200) {
            return null;
        }
        $data = json_decode((string) ($res['body'] ?? ''), true);
        return self::read($data);
    }
}
