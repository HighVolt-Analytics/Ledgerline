<?php
declare(strict_types=1);

// Same PDF the collateral page saves when its Download button is clicked.
const GUIDE_URL = 'https://ai.highvolt.tech/api/website-chatbot/public/collateral/share/AB6dnasri4WbYATOWDL3LSYD6E4-ebLx/content?disposition=attachment';
const GUIDE_NAME = 'Quantum Ledger Line Partner Program Guide.pdf';

$context = stream_context_create([
    'http' => [
        'method' => 'GET',
        'timeout' => 30,
        'ignore_errors' => true,
        'header' => "Accept: application/pdf\r\n",
    ],
]);
$body = @file_get_contents(GUIDE_URL, false, $context);
$status = 0;
foreach ($http_response_header ?? [] as $line) {
    if (preg_match('#^HTTP/\S+\s+(\d{3})#', $line, $match)) {
        $status = (int) $match[1];
    }
}

if (!is_string($body) || $body === '' || $status >= 400 || strncmp($body, '%PDF', 4) !== 0) {
    http_response_code(502);
    header('Content-Type: text/plain; charset=utf-8');
    echo 'The program guide could not be downloaded.';
    exit;
}

header('Content-Type: application/pdf');
header('Content-Disposition: attachment; filename="' . GUIDE_NAME . '"');
header('Content-Length: ' . strlen($body));
header('Cache-Control: private, max-age=300');
header('X-Content-Type-Options: nosniff');
echo $body;
