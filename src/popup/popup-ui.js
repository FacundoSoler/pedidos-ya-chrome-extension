(async function popupLoad() {
    console.log("POPUP UI JS loaded.");

    chrome.tabs.query({ 
        active: true,
        currentWindow: true
    }, ([activeTab]) => {
        if (!activeTab) return

        chrome.tabs.sendMessage(activeTab.id, {
            type: "GET_INFO",
            payload: { testProperty: "test" }
        }, (response) => {
            if (chrome.runtime.lastError) {
                console.log(`Error:": ${chrome.runtime.lastError.message}`)
            }

            console.log("Content script replied: ", response)
        })

        chrome.tabs.sendMessage(activeTab.id, {
            type: "GET_LOCATION_URL",
            payload: { }
        }, (response) => {
            if (chrome.runtime.lastError) {
                console.error(`Error: ${chrome.runtime.lastError}`);
                validateURL('');
                return;
            }

            console.log('GET LOCATION URL Response:', response);

            if (response.result) {
                validateURL(response.result);
            }
        });
    })
})()

function validateURL(url) {
    const isPedidosYaURL = url.includes('www.pedidosya.com');

    document.getElementById('correctPedidosYaURL').style.display = isPedidosYaURL ? 'block' : 'none';
    document.getElementById('incorrectPedidosYaURL').style.display = isPedidosYaURL ? 'none' : 'block';
}

document.getElementById('goToPedidosYa').addEventListener("click", (e) => {
    e.preventDefault();

    chrome.tabs.create({
        url: 'https://www.pedidosya.com.ar',
        active: true
    });
})