const { expect } = require("chai");

const buildDriver =
    require("../../../utils/driver");


const createTestUser =
    require("../../../utils/createTestUser");


const ChatPage =
    require("../../../pages/web/ChatPage");



describe("Web Chats", function () {


    let driver;

    let chatPage;

    let user;



    this.timeout(60000);



    before(async function () {


        driver =
            await buildDriver();



        user =
            await createTestUser(driver);



        chatPage =
            new ChatPage(driver);


    });



    after(async function () {

        // await driver.quit();

    });



    it("should print visible chats", async function () {


        await chatPage.openChats();



        const chats =
            await chatPage.getVisibleChats();



        expect(chats)
            .to.be.an("array");


    });


});