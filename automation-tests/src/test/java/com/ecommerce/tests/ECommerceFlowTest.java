package com.ecommerce.tests;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.ecommerce.base.BaseTest;
import com.ecommerce.pages.AdminPage;
import com.ecommerce.pages.CartPage;
import com.ecommerce.pages.CheckoutPage;
import com.ecommerce.pages.HomePage;
import com.ecommerce.pages.LoginModalPage;
import com.ecommerce.pages.OrdersPage;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

/**
 * End-to-end Selenium UI automation tests covering all 6 ShopSmart E-Commerce modules.
 */
class ECommerceFlowTest extends BaseTest {

    @Test
    @DisplayName("Storefront loads 12 products, checks availability, and opens product details")
    void shouldLoadCatalogCheckAvailabilityAndOpenDetails() {
        HomePage home = new HomePage(driver, wait);

        assertTrue(home.getBrandTitle().contains("ShopSmart"));
        assertEquals(12, home.getDisplayedProductCount());
        assertTrue(home.isAddToCartEnabled(1));
        assertFalse(home.isAddToCartEnabled(6)); // Smart LED Desk Lamp has stock = 0

        home.openProductDetails(1);
        assertEquals("Wireless Noise-Canceling Headphones", home.getDetailModalTitle());
        home.closeProductDetails();
    }

    @Test
    @DisplayName("Search, category, price range, sorting, and in-stock filters work together")
    void shouldFilterAndSortProductsAccurately() {
        HomePage home = new HomePage(driver, wait);

        home.selectCategory("Electronics");
        assertEquals(5, home.getDisplayedProductCount());

        home.selectPriceRange("Under $50");
        assertEquals(0, home.getDisplayedProductCount());
        assertTrue(home.isEmptyStateVisible());

        home.selectCategory("All");
        home.selectPriceRange("Under $50");
        home.toggleInStockOnly(); // Excludes out-of-stock Desk Lamp ($40)
        home.selectSortBy("Price: Low to High");
        assertEquals(5, home.getDisplayedProductCount());
        assertEquals("Insulated Stainless Water Bottle", home.getFirstProductTitle());

        home.searchProduct("Keyboard");
        home.selectPriceRange("All Prices");
        assertEquals(1, home.getDisplayedProductCount());
    }

    @Test
    @DisplayName("User registration validates password, supports forgot password, and authenticates")
    void shouldHandleRegistrationForgotPasswordAndLoginValidation() {
        HomePage home = new HomePage(driver, wait);
        LoginModalPage auth = home.openLoginModal();

        auth.switchToRegister();
        auth.register("Priya", "priya@example.com", "weak", "weak");
        assertTrue(auth.getRegisterError().contains("at least 8 characters"));

        auth.register("Priya", "priya@example.com", "Strong@123", "Strong@123");
        assertEquals("Hi, Priya", home.getLoggedInUserText());

        home.logout();
        auth = home.openLoginModal();
        auth.switchToForgot();
        auth.resetPassword("priya@example.com", "NewPass@123");
        assertTrue(auth.getForgotSuccess().contains("Password updated"));

        auth.switchToLogin();
        auth.login("priya@example.com", "WrongPass");
        assertEquals("Invalid email or password.", auth.getErrorMessage());

        auth.login("priya@example.com", "NewPass@123");
        assertEquals("Hi, Priya", home.getLoggedInUserText());
    }

    @Test
    @DisplayName("Cart enforces stock limits, applies SAVE10 + 10% tax, and persists after login")
    void shouldEnforceStockCalculateTaxAndPersistCartOnLogin() {
        HomePage home = new HomePage(driver, wait);

        // Product #8 (Wireless Ergonomic Mouse) has stock = 3
        home.addProductToCart(8);
        CartPage cart = home.openCart();
        cart.increaseQuantity(8);
        cart.increaseQuantity(8);
        assertEquals(3, cart.getItemQuantity(8));
        assertTrue(cart.isIncreaseDisabled(8));
        assertTrue(cart.isStockLimitWarningVisible(8));
        cart.removeItem(8);
        cart.close();

        // Product #1 ($120) x 2 = $240 subtotal, -10% SAVE10 ($24) = $216, +10% tax ($21.60) = $237.60
        home.addProductToCart(1);
        cart = home.openCart();
        cart.increaseQuantity(1);
        assertEquals("$240.00", cart.getSubtotalText());

        cart.applyPromoCode("SAVE10");
        assertTrue(cart.getPromoSuccessMessage().contains("SAVE10"));
        assertEquals("$21.60", cart.getTaxText());
        assertEquals("$237.60", cart.getTotalText());
        cart.close();

        // Persist guest cart into user account on login, then across logout/login
        LoginModalPage auth = home.openLoginModal();
        auth.login("user@shopsmart.com", "Password@123");
        assertEquals(2, home.getCartCount());

        home.logout();
        assertEquals(0, home.getCartCount());

        auth = home.openLoginModal();
        auth.login("user@shopsmart.com", "Password@123");
        assertEquals(2, home.getCartCount());
    }

    @Test
    @DisplayName("Checkout handles payment failure recovery and Orders module supports tracking, cancel, and return")
    void shouldHandlePaymentFailureAndOrderLifecycle() {
        HomePage home = new HomePage(driver, wait);
        LoginModalPage auth = home.openLoginModal();
        auth.login("user@shopsmart.com", "Password@123");

        home.addProductToCart(2); // $85
        CartPage cart = home.openCart();
        CheckoutPage checkout = cart.proceedToCheckout();

        checkout.fillShippingDetails("Alex", "user@shopsmart.com", "100 Feet Road, Bangalore", "card");
        checkout.toggleSimulatePaymentFailure();
        checkout.placeOrder();
        assertTrue(checkout.getPaymentError().contains("Payment declined"));

        // Recover and place order successfully
        checkout.toggleSimulatePaymentFailure();
        checkout.placeOrder();
        assertTrue(checkout.isOrderConfirmed());
        String newOrderId = checkout.getOrderId();
        assertTrue(newOrderId.startsWith("ORD-"));

        // Track, cancel newly placed order, and request return on delivered sample order
        OrdersPage orders = checkout.clickTrackOrder();
        assertEquals("Placed", orders.getOrderStatus(newOrderId));
        assertTrue(orders.isTrackingStepsVisible(newOrderId));

        orders.cancelOrder(newOrderId);
        assertEquals("Cancelled", orders.getOrderStatus(newOrderId));

        orders.requestReturn("ORD-100001", "Received wrong color");
        assertEquals("Return Requested", orders.getOrderStatus("ORD-100001"));
    }

    @Test
    @DisplayName("Admin dashboard manages products, updates order statuses, and blocks/unblocks users")
    void shouldManageProductsOrdersAndUsersInAdminDashboard() {
        HomePage home = new HomePage(driver, wait);
        LoginModalPage auth = home.openLoginModal();
        auth.login("admin@shopsmart.com", "Admin@123");

        AdminPage admin = home.openAdmin();
        admin.addProduct("4K Webcam Pro", "Electronics", "99", "5", "Ultra-clear streaming webcam");

        admin.switchToOrdersTab();
        admin.updateOrderStatus("ORD-100002", "Delivered");

        admin.switchToUsersTab();
        assertEquals("Active", admin.getUserStatus("usr-1"));
        admin.toggleUserStatus("usr-1");
        assertEquals("Blocked", admin.getUserStatus("usr-1"));

        admin.backToStore();
        assertEquals(13, home.getDisplayedProductCount());
    }
}
