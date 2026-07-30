const BasePage = require("./BasePage");

class LoginPage extends BasePage {
    constructor(driver) {
        super(driver);

        this.usernameInput = [
            'android=new UiSelector().resourceIdMatches("(?i).*username.*")',
            'android=new UiSelector().descriptionContains("Username")',
            'android=new UiSelector().descriptionContains("username")',
            'android=new UiSelector().className("android.widget.EditText").textContains("admin")',
            '(//android.widget.EditText)[1]'
        ];

        this.passwordInput = [
            'android=new UiSelector().resourceIdMatches("(?i).*password.*")',
            'android=new UiSelector().descriptionContains("Password")',
            'android=new UiSelector().descriptionContains("password")',
            '//android.widget.EditText[@password="true"]',
            '(//android.widget.EditText)[2]'
        ];

        this.loginButton = [
            '~Login',
            'android=new UiSelector().text("Login")',
            'android=new UiSelector().description("Login")',
            '//android.widget.Button[@text="Login" or @content-desc="Login"]',
            '//*[@clickable="true" and (@text="Login" or @content-desc="Login")]'
        ];

        this.dashboardMarkers = [
            '~All Messages Dashboard',
            'android=new UiSelector().textContains("All Messages Dashboard")',
            'android=new UiSelector().descriptionContains("All Messages Dashboard")',
            'android=new UiSelector().text("Chats")',
            'android=new UiSelector().description("Chats")',
            '//*[contains(@text,"All Messages Dashboard") or contains(@content-desc,"All Messages Dashboard")]'
        ];
    }

    async login(username = "admin", password = "password123") {
        await this.setText(this.usernameInput, username, "username field");
        await this.setText(this.passwordInput, password, "password field");
        await this.hideKeyboard();

        await this.tap(this.loginButton, "Login button");

        await this.findFirst(this.dashboardMarkers, {
            timeout: 20000,
            name: "All Messages Dashboard after login"
        });

        console.log(`Android login successful: ${username}`);
        return true;
    }
}

module.exports = LoginPage;
