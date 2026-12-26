<?php
/**
 * Chat endpoints for the website assistant (no WordPress, no database).
 *   POST api.php?do=chat     {message}                             → the answer
 *   POST api.php?do=request  {name, email, phone, message, chat}   → a lead from the chat
 *   POST api.php?do=estimate {name, phone, address, service, ...}  → a lead from the estimate form
 * Every lead is emailed to the business and saved in a private file above the public web folder.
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

/** Emails the lead and saves a copy where no web visitor can open it. True if at least one worked. */
function deliver(array $lead, array $config): bool
{
    $lead = ['received' => gmdate('Y-m-d H:i') . ' UTC'] + $lead;

    $saved = false;
    $root = realpath($_SERVER['DOCUMENT_ROOT'] ?? '') ?: dirname(__DIR__);
    $dir = dirname($root) . '/website-leads';
    if (is_dir($dir) || @mkdir($dir, 0700)) {
        $saved = @file_put_contents($dir . '/leads.jsonl', json_encode($lead, JSON_UNESCAPED_UNICODE) . "\n", FILE_APPEND | LOCK_EX) !== false;
        @chmod($dir . '/leads.jsonl', 0600);
    }

    $text = '';
    foreach ($lead as $k => $v) {
        if ($v !== '') {
            $text .= ucfirst(str_replace('_', ' ', $k)) . ': ' . $v . "\n";
        }
    }
    $oneLine = static fn (string $s): string => trim((string) preg_replace('/\s+/u', ' ', $s));
    $subject = $oneLine('New website lead: ' . $lead['name'] . ', ' . $lead['service'] . ($lead['city'] !== '' ? ' in ' . $lead['city'] : ''));
    $headers = ['From' => $config['business'] . ' website <' . $config['email'] . '>', 'Content-Type' => 'text/plain; charset=UTF-8', 'Content-Transfer-Encoding' => 'base64'];
    if (filter_var($lead['email'], FILTER_VALIDATE_EMAIL)) {
        $headers['Reply-To'] = $lead['email'];
    }
    $mailed = @mail($config['email'], '=?UTF-8?B?' . base64_encode($subject) . '?=', chunk_split(base64_encode($text)), $headers, '-f' . $config['email']);

    if (!$saved || !$mailed) {
        error_log('Website lead: saved=' . (int) $saved . ' emailed=' . (int) $mailed);
    }
    return $saved || $mailed;
}

/** Stops a flood of fake leads. */
function guard_leads(string $who, string $phone): void
{
    if (!allowed('request|' . $who, 6, 3600) || !allowed('requests', 60, 3600)) {
        out(429, ['error' => "Please call {$phone} and we'll help you right away."]);
    }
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
    guard_leads($who, $phone);
    $chat = [];
    foreach (array_slice(is_array($in['chat'] ?? null) ? $in['chat'] : [], -8) as $t) {
        if (is_array($t)) {
            $chat[] = (($t['role'] ?? '') === 'user' ? 'Visitor: ' : 'Assistant: ') . field($t, 'content', 400);
        }
    }
    $notes = trim(field($in, 'message', 1000) . ($chat ? "\n\nChat so far:\n" . implode("\n", $chat) : ''));
    $lead = ['name' => $name, 'phone' => $tel, 'email' => $email, 'service' => 'website chat', 'city' => '', 'notes' => $notes];
    if (!deliver($lead, $config)) {
        out(502, ['error' => "That didn't send. Please call {$phone}."]);
    }
    out(200, ['ok' => true]);
}

if (($_GET['do'] ?? '') === 'estimate') {
    $lead = [];
    foreach (['name' => 80, 'phone' => 30, 'email' => 120, 'address' => 200, 'city' => 60, 'service' => 80, 'current_state' => 80, 'timeline' => 80, 'budget' => 80, 'ballpark' => 80, 'notes' => 1500] as $k => $max) {
        $lead[$k] = field($in, $k, $max);
    }
    if ($lead['name'] === '' || $lead['phone'] === '') {
        out(400, ['error' => 'Please add your name and phone number.']);
    }
    guard_leads($who, $phone);
    $ok = deliver($lead, $config);
    out($ok ? 200 : 502, ['ok' => $ok]);
}
out(404, ['error' => 'Not found.']);
