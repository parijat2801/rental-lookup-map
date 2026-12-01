// Sidebar: floating overlay on the map. Drag its right edge to resize, or collapse it.
// On mobile the same toggle minimizes the bottom panel to a peek bar.
// Both are remembered in localStorage.
var SIDEBAR_MIN = 420,
    SIDEBAR_MAX = 460,
    SIDEBAR_DEFAULT = 420,
    SIDEBAR_INSET = 12,
    SIDEBAR_MOBILE_MQ = 820;
function isMobileSidebar() {
    return window.innerWidth <= SIDEBAR_MOBILE_MQ;
}
function clampSidebarWidth(width) {
    return Math.round(
        Math.max(
            SIDEBAR_MIN,
            Math.min(SIDEBAR_MAX, window.innerWidth * 0.6, width),
        ),
    );
}
var sidebarWidth = clampSidebarWidth(
    +localStorage.getItem("rental_sidebar_width") || SIDEBAR_DEFAULT,
);
var sidebarCollapsed = localStorage.getItem("rental_sidebar_collapsed") === "1";
function syncSidebarCollapseButton() {
    var btn = byId("sidebar-collapse-button");
    if (!btn) return;
    var mobile = isMobileSidebar();
    var label = mobile
        ? sidebarCollapsed
            ? "Show panel"
            : "Hide panel"
        : sidebarCollapsed
          ? "Expand sidebar"
          : "Collapse sidebar";
    var iconName = mobile
        ? sidebarCollapsed
            ? "chevron-up"
            : "chevron-down"
        : sidebarCollapsed
          ? "panel-left-open"
          : "panel-left-close";
    btn.title = label;
    btn.setAttribute("aria-label", label);
    btn.setAttribute("aria-expanded", sidebarCollapsed ? "false" : "true");
    btn.innerHTML = icon(iconName);
}
function applySidebar() {
    var root = document.documentElement.style;
    root.setProperty("--sidebar-open", sidebarWidth + "px");
    root.setProperty("--sidebar", (sidebarCollapsed ? 0 : sidebarWidth) + "px");
    document.body.classList.toggle("sidebar-collapsed", sidebarCollapsed);
    syncSidebarCollapseButton();
    if (isMobileSidebar() && sidebarCollapsed) {
        var panel = byId("sidebar");
        if (panel) {
            root.setProperty(
                "--sidebar-mobile-peek",
                Math.max(56, panel.offsetHeight) + "px",
            );
        }
    }
    if (typeof map !== "undefined" && map && map.invalidateSize) {
        requestAnimationFrame(function () {
            map.invalidateSize({ animate: false });
        });
    }
}
// Left edge clearance for map UI (sidebar width + inset); 0 when collapsed or stacked on mobile.
function sidebarOffset() {
    return sidebarCollapsed || isMobileSidebar()
        ? 0
        : sidebarWidth + SIDEBAR_INSET;
}
function toggleSidebar(collapse) {
    sidebarCollapsed = collapse === undefined ? !sidebarCollapsed : collapse;
    localStorage.setItem(
        "rental_sidebar_collapsed",
        sidebarCollapsed ? "1" : "0",
    );
    applySidebar();
}
applySidebar();
window.addEventListener("resize", syncSidebarCollapseButton);
(function () {
    var handle = byId("sidebar-resize"),
        startX = 0,
        startWidth = 0;
    handle.addEventListener("pointerdown", function (e) {
        e.preventDefault();
        handle.setPointerCapture(e.pointerId);
        startX = e.clientX;
        startWidth = sidebarWidth;
        document.body.classList.add("resizing");
    });
    handle.addEventListener("pointermove", function (e) {
        if (!document.body.classList.contains("resizing")) return;
        sidebarWidth = clampSidebarWidth(startWidth + e.clientX - startX);
        applySidebar();
    });
    function endResize() {
        if (!document.body.classList.contains("resizing")) return;
        document.body.classList.remove("resizing");
        localStorage.setItem("rental_sidebar_width", sidebarWidth);
    }
    handle.addEventListener("pointerup", endResize);
    handle.addEventListener("pointercancel", endResize);
    handle.addEventListener("dblclick", function () {
        sidebarWidth = SIDEBAR_DEFAULT;
        localStorage.setItem("rental_sidebar_width", sidebarWidth);
        applySidebar();
    });
})();
