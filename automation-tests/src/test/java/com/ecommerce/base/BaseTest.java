package com.ecommerce.base;

import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Duration;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.chrome.ChromeOptions;
import org.openqa.selenium.edge.EdgeDriver;
import org.openqa.selenium.edge.EdgeOptions;
import org.openqa.selenium.support.ui.WebDriverWait;

/**
 * Base test fixture managing WebDriver lifecycle and explicit wait configuration.
 * Supports Chrome and Edge in headless or headed mode via Maven system properties.
 */
public abstract class BaseTest {

    protected WebDriver driver;
    protected WebDriverWait wait;
    protected String baseUrl;

    @BeforeEach
    void setUp() {
        baseUrl = readProperty("baseUrl", "http://localhost:4173");
        String browser = readProperty("browser", detectDefaultBrowser()).toLowerCase();
        boolean headless = Boolean.parseBoolean(readProperty("headless", "true"));

        if ("chrome".equals(browser)) {
            ChromeOptions options = new ChromeOptions();
            if (headless) {
                options.addArguments("--headless=new");
            }
            options.addArguments("--window-size=1440,900");
            options.addArguments("--no-sandbox");
            options.addArguments("--disable-dev-shm-usage");
            driver = new ChromeDriver(options);
        } else {
            EdgeOptions options = new EdgeOptions();
            if (headless) {
                options.addArguments("--headless=new");
            }
            options.addArguments("--window-size=1440,900");
            driver = new EdgeDriver(options);
        }

        wait = new WebDriverWait(driver, Duration.ofSeconds(10));
        driver.get(baseUrl);
    }

    @AfterEach
    void tearDown() {
        if (driver != null) {
            driver.quit();
        }
    }

    private static String readProperty(String key, String defaultValue) {
        String value = System.getProperty(key);
        return (value == null || value.isBlank()) ? defaultValue : value.trim();
    }

    private static String detectDefaultBrowser() {
        String os = System.getProperty("os.name", "").toLowerCase();
        if (os.contains("win")) {
            boolean hasChrome =
                Files.exists(Path.of("C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe"))
                    || Files.exists(Path.of("C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe"));
            if (!hasChrome) {
                return "edge";
            }
        }
        return "chrome";
    }
}
