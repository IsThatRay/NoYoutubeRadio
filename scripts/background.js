var menuExists = false;

function createContextMenu() {
    if (!menuExists) {
        browser.contextMenus.create({
                id: "copy-no-radio-link",
                title: "Copy Plain Video Link",
                contexts: ["all"],
            },
            () => void browser.runtime.lastError,
        );
        menuExists = true;
    }
}

function removeContextMenu() {
    if (menuExists) {
        browser.contextMenus.remove("copy-no-radio-link");
        menuExists = false;
    }
}

function handleMessage(message) {
    console.log(`Content Script:\nType: ${message.type}\nValue: ${message.value}`);
    if (message.type == "setContextMenu") {
        if (message.value) {
            createContextMenu();
        } else {
            removeContextMenu();
        }
    }
    if (message.type == "redirect") {
        browser.tabs.update({
            url: message.value,
        });
    }
    if (message.type == "openNewTab") {
        browser.tabs.create({
            url: message.value
        });
    }
}

function handleContextMenu(info, tab) {
    if (info.menuItemId == "copy-no-radio-link") {
        var elemID = info.targetElementId;
        console.log(elemID);
        browser.tabs.sendMessage(tab.id, {
            type: "copyVideoURL",
            value: elemID
        });
    }
}

browser.runtime.onMessage.addListener(handleMessage);
browser.contextMenus.onClicked.addListener(handleContextMenu);