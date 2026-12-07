<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{{ $subjectLine }}</title>
</head>
<body style="margin:0;padding:0;background:#F5F1EA;font-family:Arial,Helvetica,sans-serif;color:#2A211D;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F5F1EA;padding:24px 12px;">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#FFFFFF;border:1px solid #D9D2C7;border-radius:6px;">
  <tr><td style="background:#3B2F2A;padding:18px 24px;border-radius:6px 6px 0 0;">
    <span style="font-family:Georgia,'Times New Roman',serif;font-size:22px;color:#F5F1EA;">HH Fabrics</span>
    <span style="font-size:11px;letter-spacing:1px;text-transform:uppercase;color:#B59F83;margin-left:8px;">Unstitched Suiting</span>
  </td></tr>
  <tr><td style="padding:24px;">
    <h1 style="font-family:Georgia,'Times New Roman',serif;font-size:22px;margin:0 0 14px;color:#3B2F2A;">{{ $heading }}</h1>
    @foreach ($lines as $line)
      <p style="font-size:15px;line-height:1.5;margin:0 0 12px;">{{ $line }}</p>
    @endforeach
    @if (count($rows) > 0)
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:8px 0 0;">
        @foreach ($rows as $label => $value)
          <tr>
            <td style="padding:8px 0;border-top:1px solid #EDE7DC;font-size:14px;color:#6B5F58;">{{ $label }}</td>
            <td align="right" style="padding:8px 0;border-top:1px solid #EDE7DC;font-size:14px;color:#2A211D;">{{ $value }}</td>
          </tr>
        @endforeach
      </table>
    @endif
    @if ($ctaLabel && $ctaUrl)
      <p style="margin:20px 0 4px;"><a href="{{ $ctaUrl }}" style="display:inline-block;background:#3B2F2A;color:#F5F1EA;text-decoration:none;padding:12px 22px;border-radius:4px;font-size:15px;">{{ $ctaLabel }}</a></p>
    @endif
  </td></tr>
  <tr><td style="padding:16px 24px;border-top:1px solid #EDE7DC;font-size:12px;line-height:1.5;color:#6B5F58;">
    @foreach ($footer as $f)
      <div>{{ $f }}</div>
    @endforeach
  </td></tr>
</table>
</td></tr>
</table>
</body>
</html>