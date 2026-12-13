/**
 * menu.js
 * Menu button for small screens: shows or hides the header links
 */

const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.getElementById("site-nav");

// Open or close the menu, and tell screen readers whether it's open
menuToggle.addEventListener("click", () => {
    const isOpen = siteNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
});
