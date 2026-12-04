function requiredEnv(name) {
    const value = process.env[name];
    if (!value) throw new Error(`Set ${name} for an authorized test account.`);
    return value;
}

module.exports = {
    admin: {
        //Default credentials for the admin user. Change these values if Appium Inspector shows another available username and password.
        get username() { return requiredEnv("QA_ANDROID_USERNAME"); },
        get password() { return requiredEnv("QA_ANDROID_PASSWORD"); }
    },

    // Change this one value if Appium Inspector shows another available username.
    recipient: "Bob",

    messages: {
        assessment: "Hey user! This is done for assessment",
        followUp: "Android automation follow-up message."
    }
};
