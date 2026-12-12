package com.ecommerce.pages;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.support.ui.WebDriverWait;

/**
 * Page Object for the Sign In, Register, and Forgot Password modal dialog.
 */
public class LoginModalPage extends BasePage {

    private static final By TAB_LOGIN = By.cssSelector("[data-testid='auth-tab-login']");
    private static final By TAB_REGISTER = By.cssSelector("[data-testid='auth-tab-register']");
    private static final By TAB_FORGOT = By.cssSelector("[data-testid='auth-tab-forgot']");

    private static final By EMAIL_INPUT = By.cssSelector("[data-testid='login-email']");
    private static final By PASSWORD_INPUT = By.cssSelector("[data-testid='login-password']");
    private static final By SUBMIT_BUTTON = By.cssSelector("[data-testid='login-submit-btn']");
    private static final By ERROR_MESSAGE = By.cssSelector("[data-testid='login-error']");

    private static final By REG_NAME = By.cssSelector("[data-testid='register-name']");
    private static final By REG_EMAIL = By.cssSelector("[data-testid='register-email']");
    private static final By REG_PASSWORD = By.cssSelector("[data-testid='register-password']");
    private static final By REG_CONFIRM = By.cssSelector("[data-testid='register-confirm-password']");
    private static final By REG_SUBMIT = By.cssSelector("[data-testid='register-submit-btn']");
    private static final By REG_ERROR = By.cssSelector("[data-testid='register-error']");

    private static final By FORGOT_EMAIL = By.cssSelector("[data-testid='forgot-email']");
    private static final By FORGOT_NEW_PASS = By.cssSelector("[data-testid='forgot-new-password']");
    private static final By FORGOT_SUBMIT = By.cssSelector("[data-testid='forgot-submit-btn']");
    private static final By FORGOT_SUCCESS = By.cssSelector("[data-testid='forgot-success']");

    public LoginModalPage(WebDriver driver, WebDriverWait wait) {
        super(driver, wait);
    }

    public void switchToLogin() {
        click(TAB_LOGIN);
    }

    public void switchToRegister() {
        click(TAB_REGISTER);
    }

    public void switchToForgot() {
        click(TAB_FORGOT);
    }

    public void login(String email, String password) {
        type(EMAIL_INPUT, email);
        type(PASSWORD_INPUT, password);
        click(SUBMIT_BUTTON);
    }

    public String getErrorMessage() {
        return textOf(ERROR_MESSAGE);
    }

    public void register(String name, String email, String password, String confirmPassword) {
        type(REG_NAME, name);
        type(REG_EMAIL, email);
        type(REG_PASSWORD, password);
        type(REG_CONFIRM, confirmPassword);
        click(REG_SUBMIT);
    }

    public String getRegisterError() {
        return textOf(REG_ERROR);
    }

    public void resetPassword(String email, String newPassword) {
        type(FORGOT_EMAIL, email);
        type(FORGOT_NEW_PASS, newPassword);
        click(FORGOT_SUBMIT);
    }

    public String getForgotSuccess() {
        return textOf(FORGOT_SUCCESS);
    }
}
