// A browser dialog ("Are you sure?") and who answers it.
type Handler = (message: string) => boolean;
let dialogHandler: Handler | undefined;

// What the test sets up, like page.once('dialog', ...).
function onDialog(handler: Handler) {
  dialogHandler = handler;
}

// What the page does when the button is clicked.
function clickCloseCard(): string {
  const message = 'Close the credit card ending 4417? This cannot be undone.';
  // With no handler, Playwright dismisses the dialog: the answer is "Cancel".
  const ok = dialogHandler ? dialogHandler(message) : false;
  dialogHandler = undefined; // once: the handler is used a single time
  return ok ? 'card closed' : 'card still open';
}

console.log('no handler:', clickCloseCard());

onDialog((message) => {
  console.log('  dialog says:', message);
  return true; // like dialog.accept()
});
console.log('accept:    ', clickCloseCard());
console.log('again:     ', clickCloseCard());
