const { By, until } = require("selenium-webdriver");

class LoginPage {

    constructor(driver) {
        this.driver = driver;
    }

    async open() {
        await this.driver.get("https://server.peafowl-eagle.ts.net/furgechat/login");
    }

    async login(username, password) {

        await this.driver.wait(
            until.elementLocated(By.id("username")),
            10000
        );

        await this.driver.findElement(By.id("username")).sendKeys(username);
        await this.driver.findElement(By.id("password")).sendKeys(password);

        const checkbox = await this.driver.findElement(By.id("captcha"));

        if (!(await checkbox.isSelected())) {
            await checkbox.click();
        }

        await this.driver.findElement(By.css("button[type='submit']")).click();

    }

}

module.exports = LoginPage;