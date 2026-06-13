$BackendUrl = "http://localhost:3001"
$ServerUrl = "http://localhost:8001"

function Test-Endpoint {
    param (
        [string]$Method,
        [string]$Url,
        [hashtable]$Body = $null,
        [string]$Token = $null
    )

    Write-Host "`n[$Method] $Url" -ForegroundColor Cyan
    
    $headers = @{}
    if ($Token) {
        $headers["Authorization"] = "Bearer $Token"
    }

    try {
        if ($Body) {
            $jsonBody = $Body | ConvertTo-Json -Depth 10
            $headers["Content-Type"] = "application/json"
            $response = Invoke-RestMethod -Method $Method -Uri $Url -Body $jsonBody -Headers $headers -ErrorAction Stop
        } else {
            $response = Invoke-RestMethod -Method $Method -Uri $Url -Headers $headers -ErrorAction Stop
        }
        
        Write-Host "SUCCESS" -ForegroundColor Green
        $response | ConvertTo-Json -Depth 3 | Write-Host
        return $response
    } catch {
        Write-Host "FAILED: $($_.Exception.Message)" -ForegroundColor Red
        if ($_.ErrorDetails) {
            Write-Host $_.ErrorDetails.Message -ForegroundColor Red
        }
        return $null
    }
}

Write-Host "=========================================" -ForegroundColor Yellow
Write-Host "TESTING BACKEND EXPRESS (PORT 3001)" -ForegroundColor Yellow
Write-Host "=========================================" -ForegroundColor Yellow

# 1. Backend Health
Test-Endpoint -Method "GET" -Url "$BackendUrl/health"

# 2. Login
$loginRes = Test-Endpoint -Method "POST" -Url "$BackendUrl/api/auth/login" -Body @{ email = "admin@musia.local"; password = "admin123" }
$token = $null
if ($loginRes -and $loginRes.success) {
    $token = $loginRes.data.accessToken
}

# 3. Create Artwork
$artworkRes = Test-Endpoint -Method "POST" -Url "$BackendUrl/api/artworks" -Body @{
    title = "Test Artwork"
    artist = "John Doe"
    room = "Hall A"
}

# 4. Get Artworks
Test-Endpoint -Method "GET" -Url "$BackendUrl/api/artworks"

# 5. Create Trajectory
if ($artworkRes -and $artworkRes.success) {
    $artworkId = $artworkRes.data.id
    Test-Endpoint -Method "POST" -Url "$BackendUrl/api/trajectories" -Body @{
        name = "Test Tour"
        estimatedDuration = 15
        steps = @(
            @{ artworkId = $artworkId; stopDuration = 30 }
        )
    }
}

# 6. Get Trajectories
Test-Endpoint -Method "GET" -Url "$BackendUrl/api/trajectories"

Write-Host "`n=========================================" -ForegroundColor Yellow
Write-Host "TESTING SERVER FASTAPI (PORT 8001)" -ForegroundColor Yellow
Write-Host "=========================================" -ForegroundColor Yellow

# 1. Robot Move
Test-Endpoint -Method "POST" -Url "$ServerUrl/robot/move" -Body @{ linear_x = 0.5; angular_z = 0.0 }

# 2. Robot Stop
Test-Endpoint -Method "POST" -Url "$ServerUrl/robot/stop"

# 3. SLAM Save (Will likely fail if ROS is not running, testing error handling)
Write-Host "`n[Note: SLAM endpoints might return 500 if ROS2 is not installed locally. This is expected.]" -ForegroundColor Gray
Test-Endpoint -Method "POST" -Url "$ServerUrl/slam/save"

Write-Host "`nTests Finished!" -ForegroundColor Yellow
