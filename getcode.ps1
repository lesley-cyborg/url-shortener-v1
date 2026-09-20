# 1. Create a short code
$response = Invoke-RestMethod -Uri http://localhost:3000/shorten `
  -Method POST `
  -ContentType "application/json" `
  -Body '{"url": "https://example.com/articles/software-engineering"}'

$response          # shows the code and shortUrl
$code = $response.code

# 2. Test the redirect (use -MaximumRedirection 0 to see the 301)
Invoke-WebRequest -Uri "http://localhost:3000/$code" -MaximumRedirection 0 -ErrorAction SilentlyContinue | 
  Select-Object StatusCode, Headers