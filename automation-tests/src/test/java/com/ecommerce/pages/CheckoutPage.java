package com.ecommerce.pages;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.support.ui.Select;
import org.openqa.selenium.support.ui.WebDriverWait;

/**
 * Page Object for the Checkout, Payment Simulation, and Order Confirmation modal.
 */
public class CheckoutPage extends BasePage {

    private static final By NAME_INPUT = By.cssSelector("[data-testid='checkout-name']");
    private static final By EMAIL_INPUT = By.cssSelector("[data-testid='checkout-email']");
    private static final By ADDRESS_INPUT = By.cssSelector("[data-testid='checkout-address']");
    private static final By PAYMENT_SELECT = By.cssSelector("[data-testid='checkout-payment']");
    private static final By SIMULATE_FAILURE_CHECKBOX = By.cssSelector("[data-testid='simulate-payment-failure']");
    private static final By PAYMENT_ERROR = By.cssSelector("[data-testid='payment-error']");
    private static final By PLACE_ORDER_BTN = By.cssSelector("[data-testid='place-order-btn']");
    private static final By ORDER_CONFIRMATION = By.cssSelector("[data-testid='order-confirmation']");
    private static final By ORDER_ID = By.cssSelector("[data-testid='order-id']");
    private static final By TRACK_ORDER_BTN = By.cssSelector("[data-testid='view-orders-after-checkout']");

    public CheckoutPage(WebDriver driver, WebDriverWait wait) {
        super(driver, wait);
    }

    public void fillShippingDetails(String name, String email, String address, String paymentValue) {
        type(NAME_INPUT, name);
        type(EMAIL_INPUT, email);
        type(ADDRESS_INPUT, address);
        new Select(waitForVisible(PAYMENT_SELECT)).selectByValue(paymentValue);
    }

    public void toggleSimulatePaymentFailure() {
        click(SIMULATE_FAILURE_CHECKBOX);
    }

    public void placeOrder() {
        click(PLACE_ORDER_BTN);
    }

    public String getPaymentError() {
        return textOf(PAYMENT_ERROR);
    }

    public boolean isOrderConfirmed() {
        return waitForVisible(ORDER_CONFIRMATION).isDisplayed();
    }

    public String getOrderId() {
        return textOf(ORDER_ID);
    }

    public OrdersPage clickTrackOrder() {
        click(TRACK_ORDER_BTN);
        return new OrdersPage(driver, wait);
    }
}
