var lastModel;
var previewLink;

var contianerClasses = ".yt-lockup-view-model, .ytd-item-section-renderer"

function getLinkElement(elem) {
    // Handle previews on video sidebar
    if (!elem) {
        if (lastModel == null) {
            return;
        }
        elem = lastModel;
        lastModel = null;
    }

    if (elem.nodeName == "A")
        return elem;
    // Handle preview links (disappear when stop hover)
    if (elem.classList.contains("video-stream"))
        return previewLink;

    var container = elem.closest(contianerClasses);
    return container?.querySelector("a");
}

function copyLinkToClipboard(elem) {
    var linkElem = getLinkElement(elem);
    var url;

    if (linkElem instanceof Element) {
        url = new URL(linkElem.href);
    } else if (linkElem instanceof URL) {
        url = linkElem;
    } else {
        console.log("No link found :(((");
        return;
    }

    const videoId = url.searchParams.get("v");
    if (!videoId) {
        console.log("Not youtube video link :((");
        return;
    }

    const clipboardData = {
        "text/plain": "https://www.youtube.com/watch?v=" + videoId
    };
    const clipboardItem = new ClipboardItem(clipboardData);
    navigator.clipboard.write([clipboardItem]);
    // Clear preview link after copy
    previewLink = null;
}

function handleMessage(message) {
    if (message.type == "copyVideoURL") {
        var elem = browser.menus.getTargetElement(message.value);
        copyLinkToClipboard(elem);
    }
}

document.addEventListener("mousedown", function (e) {
    // Listen for right click (for contextmenu)
    if (e.button == 2) {
        // Find relevant containers for link element
        var model = e.target.closest(contianerClasses);
        var preview = e.target.closest("#video-preview-container");

        var isYTElement = model != null || preview != null;

        // Store link for video preview as href is removed after hover is stopped
        if (preview) {
            var linkElem = preview.querySelector("a");
            previewLink = new URL(linkElem.href);
        }

        // Show or Hide the context menu option depending on what element is clicked
        if (isYTElement) {
            lastModel = model;
            browser.runtime.sendMessage({
                type: "setContextMenu",
                value: true,
            });
        } else {
            browser.runtime.sendMessage({
                type: "setContextMenu",
                value: false,
            });
        }
    }
});

document.addEventListener("auxclick", function (e) {
    if (e.button == 1) {
        var preview = e.target.closest("#video-preview-container");

        // Search for link in ancestor or search for link as child of preview
        var linkElem = preview?.querySelector("a") || getLinkElement(e.target);

        if (linkElem) {
            // Grab URL params
            const url = new URL(linkElem.href);
            const videoID = url.searchParams.get("v");
            const radio = url.searchParams.get("start_radio");
            const pp = url.searchParams.get("pp");

            // Music videos will have the radio tag and a pp tag
            const isMusicVideo = radio && pp;
            if (isMusicVideo) {
                // Prevent default middle click behaviour and open page in new tab
                e.preventDefault();
                const cleanURL = `https://www.youtube.com/watch?v=${videoID}`;
                console.log("Redirecting to clean URL");
                browser.runtime.sendMessage({
                    type: "openNewTab",
                    value: cleanURL,
                });
            }
        }
    }
});

document.addEventListener("click", function (e) {
    if (e.target instanceof Element) {
        var preview = e.target.closest("#video-preview-container");

        // Search for link in ancestor or search for link as child of preview
        var linkElem = preview?.querySelector("a") || getLinkElement(e.target);
        
        if (linkElem) {
            // Grab URL params
            const url = new URL(linkElem.href);
            const videoID = url.searchParams.get("v");
            const radio = url.searchParams.get("start_radio");
            const pp = url.searchParams.get("pp");

            // Music videos will have the radio tag and a pp tag
            const isMusicVideo = radio && pp;
            if (isMusicVideo) {
                // Prevent default link clickthrough and redirect to clean URL
                e.preventDefault();
                const cleanURL = `https://www.youtube.com/watch?v=${videoID}`;
                console.log("Redirecting to clean URL");
                browser.runtime.sendMessage({
                    type: "redirect",
                    value: cleanURL,
                });
            }
        }
    }
}, true);

browser.runtime.onMessage.addListener(handleMessage);