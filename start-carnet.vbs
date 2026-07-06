' Lance Carnet sans fenêtre de terminal (double-clic).
Set wshShell = CreateObject("WScript.Shell")
scriptDirectory = CreateObject("Scripting.FileSystemObject").GetParentFolderName(WScript.ScriptFullName)
wshShell.CurrentDirectory = scriptDirectory
wshShell.Run """" & scriptDirectory & "\node_modules\electron\dist\electron.exe"" .", 0, False
