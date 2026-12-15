// A page object: a class that keeps one page's locators and actions together.
// FakePage stands in for Playwright's page and only prints what it is asked to do.
class FakePage {
  goto(url: string) {
    console.log('  goto', url);
  }
  fill(field: string, value: string) {
    console.log('  fill', field, 'with', value);
  }
  click(button: string) {
    console.log('  click', button);
  }
}

class LoginPage {
  readonly page: FakePage;
  readonly username = 'Username';
  readonly password = 'Password';
  readonly signInButton = 'Sign in';

  constructor(page: FakePage) {
    this.page = page;
  }

  open() {
    this.page.goto('/login');
  }

  signIn(username: string, password: string) {
    this.page.fill(this.username, username);
    this.page.fill(this.password, password);
    this.page.click(this.signInButton);
  }
}

// The test says what it does; the page object knows how.
const loginPage = new LoginPage(new FakePage());
console.log('test: sign in as alice');
loginPage.open();
loginPage.signIn('alice', 'CardVault-Demo-1');
