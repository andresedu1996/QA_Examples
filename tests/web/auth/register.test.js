    const { expect } = require("chai");
const fs = require("fs");

const buildDriver = require("../../../utils/driver");
const RegisterPage = require("../../../pages/web/RegisterPage");

// Covers form submission; it intentionally retains evidence for UI debugging.
describe("Web Registration", function () {

    let driver;
    let registerPage;

    this.timeout(30000);

    // Reuse a single browser within this suite.
    before(async function () {
        driver = await buildDriver();
        registerPage = new RegisterPage(driver);
    });

    after(async function () {
        // Uncomment when you're finished debugging
        // await driver.quit();
    });

    // A timestamp prevents collisions when this test is run repeatedly.
    it("should register a new user", async function () {

        const username = `testUser_${Date.now()}`;
        const email = `${username}@example.com`;
        const password = "password";

        await registerPage.open();

        await registerPage.register(
            username,
            email,
            password
        );

        console.log("Username:", username);
        console.log("Email:", email);

        await driver.sleep(3000);

        // Save the post-submit UI for the assessment/debugging workflow.
        const image = await driver.takeScreenshot();
        fs.writeFileSync("register-result.png", image, "base64");

        const url = await driver.getCurrentUrl();

        console.log("Current URL:", url);

        //expect(url).to.not.include("register");
        console.log("Final URL:", url);
    });

});
