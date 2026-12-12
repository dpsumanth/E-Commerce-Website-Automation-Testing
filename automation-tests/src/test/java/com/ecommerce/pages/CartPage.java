package com.ecommerce.pages;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.support.ui.WebDriverWait;

/**
 * Page Object for the slide-over Shopping Cart drawer.
 */
public class CartPage extends BasePage {

    private static final By CLOSE_CART_BTN = By.cssSelector("[data-testid='close-cart-btn']");
    private static final By PROMO_INPUT = By.cssSelector("[data-testid='promo-input']");
    private static final By APPLY_PROMO_BTN = By.cssSelector("[data-testid='apply-promo-btn']");
    private static final By PROMO_ERROR = By.cssSelector("[data-testid='promo-error']");
    private static final By PROMO_SUCCESS = By.cssSelector("[data-testid='promo-success']");
    private static final By SUBTOTAL = By.cssSelector("[data-testid='cart-subtotal']");
    private static final By TAX = By.cssSelector("[data-testid='cart-tax']");
    private static final By TOTAL = By.cssSelector("[data-testid='cart-total']");
    private static final By CHECKOUT_BTN = By.cssSelector("[data-testid='checkout-btn']");
    private static final By EMPTY_CART = By.cssSelector("[data-testid='empty-cart']");

    public CartPage(WebDriver driver, WebDriverWait wait) {
        super(driver, wait);
    }

    public void close() {
        click(CLOSE_CART_BTN);
    }

    public void increaseQuantity(int productId) {
        click(By.cssSelector("[data-testid='increase-qty-" + productId + "']"));
    }

    public boolean isIncreaseDisabled(int productId) {
        return !waitForVisible(By.cssSelector("[data-testid='increase-qty-" + productId + "']")).isEnabled();
    }

    public boolean isStockLimitWarningVisible(int productId) {
        return isVisible(By.cssSelector("[data-testid='stock-limit-msg-" + productId + "']"));
    }

    public void removeItem(int productId) {
        click(By.cssSelector("[data-testid='remove-item-" + productId + "']"));
    }

    public int getItemQuantity(int productId) {
        return Integer.parseInt(textOf(By.cssSelector("[data-testid='item-qty-" + productId + "']")));
    }

    public void applyPromoCode(String code) {
        type(PROMO_INPUT, code);
        click(APPLY_PROMO_BTN);
    }

    public String getPromoSuccessMessage() {
        return textOf(PROMO_SUCCESS);
    }

    public String getPromoErrorMessage() {
        return textOf(PROMO_ERROR);
    }

    public String getSubtotalText() {
        return textOf(SUBTOTAL);
    }

    public String getTaxText() {
        return textOf(TAX);
    }

    public String getTotalText() {
        return textOf(TOTAL);
    }

    public boolean isEmpty() {
        return isVisible(EMPTY_CART);
    }

    public CheckoutPage proceedToCheckout() {
        click(CHECKOUT_BTN);
        return new CheckoutPage(driver, wait);
    }
}
