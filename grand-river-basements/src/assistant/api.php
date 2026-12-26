<?php
/**
 * Chat endpoints for the website assistant (no WordPress, no database).
 *   POST api.php?do=chat     {message}                             → the answer
 *   POST api.php?do=request  {name, email, phone, message, chat}   → sent to the same place as estimate requests
 * key.php (the TypeSafe key) is written at deploy time from a GitHub secret. Without it the
 * assistant still answers by keywords.
 */
define('ABSPATH', __DIR__);
require __DIR__ . '/brain.php';
require __DIR__ . '/jev.php';

function out(int $code, array $data): void
{
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Robots-Tag: noindex');
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

/** Counts calls in a temp file. Visitor addresses are only kept as a hash. */
function allowed(string $name, int $max, int $seconds): bool
{
    $f = @fopen(sys_get_temp_dir() . '/grb_' . hash('sha256', __DIR__ . '|' . $name), 'c+');
    if (!$f) {
        return true;
    }
    flock($f, LOCK_EX);
    [$start, $n] = array_map('intval', explode(' ', (string) stream_get_contents($f)) + [0, 0]);
    if (time() - $start >= $seconds) {
        $start = time();
        $n = 0;
    }
    $ok = $n < $max;
    if ($ok) {
        ftruncate($f, 0);
        rewind($f);
        fwrite($f, $start . ' ' . ($n + 1));
    }
    fclose($f);
    return $ok;
}

function post_json(string $url, array $headers, string $body, int $timeout): array
{
    $lines = [];
    foreach ($headers as $k => $v) {
        $lines[] = $k . ': ' . $v;
    }
    $c = curl_init($url);
    curl_setopt_array($c, [CURLOPT_POST => true, CURLOPT_POSTFIELDS => $body, CURLOPT_HTTPHEADER => $lines, CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => $timeout]);
    $res = curl_exec($c);
    $code = (int) curl_getinfo($c, CURLINFO_RESPONSE_CODE);
    return ['code' => $code, 'body' => is_string($res) ? $res : ''];
}

function field(array $in, string $k, int $max): string
{
    $v = $in[$k] ?? '';
    $v = is_scalar($v) ? (string) $v : '';
    return trim(mb_substr((string) preg_replace('/[\x00-\x08\x0B-\x1F\x7F]/u', '', $v), 0, $max));
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    out(405, ['error' => 'Method not allowed.']);
}
$in = json_decode((string) file_get_contents('php://input', false, null, 0, 20000), true);
if (!is_array($in)) {
    out(400, ['error' => 'Bad request.']);
}
$config = json_decode((string) file_get_contents(__DIR__ . '/business.json'), true);
$phone = $config['phone'];
// Behind Hostinger's CDN many visitors can share REMOTE_ADDR, so the forwarded address is part of the key.
$who = ($_SERVER['REMOTE_ADDR'] ?? '') . '|' . ($_SERVER['HTTP_X_FORWARDED_FOR'] ?? '');

if (($_GET['do'] ?? '') === 'chat') {
    if (!allowed('chat|' . $who, 40, 600)) {
        out(429, ['error' => "That's a lot of messages. Please wait a few minutes, or call {$phone}."]);
    }
    $key = is_file(__DIR__ . '/key.php') ? (string) require __DIR__ . '/key.php' : '';
    $jev = $key === '' ? null : static function (string $message, array $criteria) use ($key, $config) {
        // A daily ceiling, so a bot can never run up the bill.
        return allowed('jev', 1000, 86400) ? WA_Jev::ask($key, $message, $criteria, $config, 'post_json') : null;
    };
    $r = (new WA_Brain($config, [], $jev))->reply(field($in, 'message', 500));
    out(200, ['answer' => $r['answer'], 'chips' => $r['chips'], 'links' => $r['links'], 'form' => $r['form'], 'route' => $r['route']]);
}

if (($_GET['do'] ?? '') === 'request') {
    if (field($in, 'website', 100) !== '') {
        out(200, ['ok' => true]); // hidden field: only bots fill it
    }
    $name = field($in, 'name', 80);
    $email = field($in, 'email', 120);
    $tel = field($in, 'phone', 30);
    $emailOk = (bool) filter_var($email, FILTER_VALIDATE_EMAIL);
    if ($name === '' || ($email !== '' && !$emailOk) || (!$emailOk && strlen((string) preg_replace('/\D/', '', $tel)) < 10)) {
        out(400, ['error' => 'Please add your name and a working email or phone number.']);
    }
    if (!allowed('request|' . $who, 4, 3600) || !allowed('requests', 60, 3600)) {
        out(429, ['error' => "Please call {$phone} and we'll help you right away."]);
    }
    $chat = [];
    foreach (array_slice(is_array($in['chat'] ?? null) ? $in['chat'] : [], -8) as $t) {
        if (is_array($t)) {
            $chat[] = (($t['role'] ?? '') === 'user' ? 'Visitor: ' : 'Assistant: ') . field($t, 'content', 400);
        }
    }
    $notes = trim(field($in, 'message', 1000) . ($chat ? "\n\nChat so far:\n" . implode("\n", $chat) : ''));
    // Same fields as the estimate form, so it arrives and is saved the same way.
    $lead = ['name' => $name, 'phone' => $tel ?: '-', 'address' => '-', 'email' => $email, 'notes' => $notes,
        'service' => 'Website chat', 'current_state' => '-', 'city' => '-', 'timeline' => '-', 'budget' => '-', 'ballpark' => '-',
        'source' => 'website-chat', 'created_at' => gmdate('Y-m-d\TH:i:s\Z')];
    $res = post_json($config['lead_endpoint'], ['Content-Type' => 'application/json'], (string) json_encode($lead), 12);
    if ($res['code'] !== 200) {
        out(502, ['error' => "That didn't send. Please call {$phone}."]);
    }
    out(200, ['ok' => true]);
}
out(404, ['error' => 'Not found.']);
