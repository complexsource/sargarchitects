param([ValidateSet("connect","preview","verify")][string]$Action="connect")
$ErrorActionPreference="Stop"
Set-Location -LiteralPath $PSScriptRoot
$folder=Join-Path $env:LOCALAPPDATA "SargArchitect"
$path=Join-Path $folder "hostinger.xml"
$env:SMTP_USER="info@sargarchitects.design"
if($Action -eq "connect"){
 Add-Type -AssemblyName System.Windows.Forms
 Add-Type -AssemblyName System.Drawing
 [System.Windows.Forms.Application]::EnableVisualStyles()
 $dialog=New-Object Windows.Forms.Form
 $dialog.Text="Sarg Architect | Local email setup"
 $dialog.StartPosition="CenterScreen"
 $dialog.ClientSize=New-Object Drawing.Size(520,258)
 $dialog.FormBorderStyle="FixedDialog"
 $dialog.MaximizeBox=$false
 $dialog.MinimizeBox=$false
 $dialog.TopMost=$true
 $dialog.Font=New-Object Drawing.Font("Segoe UI",10)
 $label=New-Object Windows.Forms.Label
 $label.SetBounds(22,18,475,104)
 $label.Text="Hostinger mailbox password for info@sargarchitects.design`r`n`r`nConnect to smtp.hostinger.com over TLS. After verification the password will be encrypted for this Windows user and saved locally for the Sarg website preview."
 $box=New-Object Windows.Forms.TextBox
 $box.UseSystemPasswordChar=$true
 $box.SetBounds(22,130,475,32)
 $ok=New-Object Windows.Forms.Button
 $ok.SetBounds(298,188,199,43)
 $ok.Text="Verify and save locally"
 $ok.DialogResult="OK"
 $cancel=New-Object Windows.Forms.Button
 $cancel.Text="Cancel"
 $cancel.SetBounds(185,188,105,43)
 $cancel.DialogResult="Cancel"
 $dialog.Controls.AddRange(@($label,$box,$ok,$cancel))
 $dialog.AcceptButton=$ok
 $dialog.CancelButton=$cancel
 if($dialog.ShowDialog() -ne "OK" -or !$box.Text.Length){$dialog.Dispose();Write-Output "Cancelled";exit 1}
 $secret=ConvertTo-SecureString -String $box.Text -AsPlainText -Force
 $box.Clear()
 $dialog.Dispose()
}else{$secret=Import-Clixml -LiteralPath $path}
try{
 $env:SMTP_PASS=[System.Net.NetworkCredential]::new("",$secret).Password
 if($Action -eq "preview"){
  $env:ENQUIRY_ORIGIN="http://localhost:3100"
  node node_modules/next/dist/bin/next start -H localhost -p 3100
 }else{
  node -e "const n=require('nodemailer');n.createTransport({host:'smtp.hostinger.com',port:465,secure:true,auth:{user:process.env.SMTP_USER,pass:process.env.SMTP_PASS},connectionTimeout:12000,socketTimeout:15000}).verify().then(()=>console.log('SMTP verified')).catch(e=>{console.error('SMTP verification failed',e.code,e.responseCode);process.exitCode=1})"
  if($LASTEXITCODE -ne 0){exit 1}
  if($Action -eq "connect"){
   [void][IO.Directory]::CreateDirectory($folder)
   $secret | Export-Clixml -LiteralPath $path
   Write-Output "Saved with Windows DPAPI"
  }
 }
}finally{Remove-Item Env:SMTP_PASS -ErrorAction SilentlyContinue;$secret.Dispose()}
