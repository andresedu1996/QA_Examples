const { expect } = require("chai");

const buildDriver = require("../../../utils/driver");
const RegisterPage = require("../../../pages/web/RegisterPage");
const LoginPage = require("../../../pages/web/LoginPage");

// This test creates its own account so it does not depend on seeded web data.
describe("Web Login", function () {

    let driver;
    let registerPage;
    let loginPage;
    let user;

    this.timeout(60000);

    // Build one browser session and create the account used by the assertion.
    before(async function () {

        driver = await buildDriver();

        registerPage = new RegisterPage(driver);
        loginPage = new LoginPage(driver);

        // Generate a unique user
        const username = `testUser_${Date.now()}`;

        user = {
            username,
            email: `${username}@example.com`,
            password: "password123"
        };

        console.log("Creating user:", user.username);

        // Register the user first
        await registerPage.open();

        await registerPage.register(
            user.username,
            user.email,
            user.password
        );

        console.log("User registered successfully");
    });

    after(async function () {
        // Uncomment when you're done debugging
        // await driver.quit();
    });

    // A successful login must leave the Login route.
    it("should login with the newly created user", async function () {

        await loginPage.open();
        await driver.sleep(30000);
        await loginPage.login(
            user.username,
            user.password
        );

        const url = await driver.getCurrentUrl();

        console.log("Current URL:", url);

        expect(url).to.not.include("login");
    });

});
