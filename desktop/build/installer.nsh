; Binkx Browse - custom installer wizard pages
!macro customWelcomePage
  !define MUI_WELCOMEPAGE_TITLE "Welcome to Binkx Browse"
  !define MUI_WELCOMEPAGE_TEXT "Binkx Browse is your colourful, bouncy web browser.$\r$\n$\r$\nThis wizard will set it up on your PC - it only takes a moment.$\r$\n$\r$\nAlready have Binkx? This will update it and keep your tabs, bookmarks and settings.$\r$\n$\r$\nClick Next to continue."
  !insertmacro MUI_PAGE_WELCOME
!macroend

!macro customFinishPage
  !define MUI_FINISHPAGE_TITLE "Binkx Browse is ready"
  !define MUI_FINISHPAGE_TEXT "Binkx Browse is installed.$\r$\n$\r$\nFuture updates install from inside the browser - no need to run this again."
  !define MUI_FINISHPAGE_RUN "$INSTDIR\${APP_EXECUTABLE_FILENAME}"
  !define MUI_FINISHPAGE_RUN_TEXT "Launch Binkx Browse"
  !insertmacro MUI_PAGE_FINISH
!macroend

; Silent updates from inside Binkx: show a small "Updating Binkx" window so people know it's working
!macro customInit
  IfSilent 0 +2
    Banner::show /set 76 "Updating Binkx Browse..." "This only takes a few seconds - Binkx will reopen by itself."
!macroend

!macro customInstall
  IfSilent 0 +2
    Banner::destroy
!macroend
