// ==UserScript==
// @name         MAL aired episodes
// @namespace    https://github.com/AxelFriman
// @version      2026-08-17
// @description  Adds currently aired eposodes count to MAL. Every number is a page fetch so it WILL affect performance.
// @author       AxelFriman
// @match        https://myanimelist.net/animelist/*
// @grant        none
// ==/UserScript==

(async function() {
    "use strict";

    const rows = Array.from(document.querySelectorAll("tr.list-table-data"));

    for (const row of rows) {
        const titleCell = row.querySelector("td.data.title");
        const progressCell = row.querySelector("td.data.progress");

        if (titleCell && progressCell) {
            const titleLink = titleCell.querySelector("a.link.sort");
            const plusButton = progressCell.querySelector("& > div > a");

            const placeholder = document.createElement("span");
            // the color of this is hadled by MAL's global styles
            placeholder.textContent = "(?) ";
            plusButton.before(placeholder);

            const showAiredButton = document.createElement("button");
            showAiredButton.textContent = "Show aired";
            showAiredButton.style.background = "none";
            showAiredButton.style.border = "none";
            showAiredButton.style.padding = "0";
            showAiredButton.style.color = window.getComputedStyle(plusButton).color;
            showAiredButton.style.cursor = "pointer";
            showAiredButton.style.font = "inherit";


            showAiredButton.addEventListener("click", async () =>{
                const episodeCount = await getEpisodeCount(titleLink.href);
                placeholder.textContent = placeholder.textContent.replace("?", episodeCount);
            });

            progressCell.appendChild(showAiredButton);
        }
    }

})();

async function getEpisodeCount(url, selector = ".episode-number.nowrap") {
    try {
        const response = await fetch(url + "/episode");

        if (!response.ok) {
            return {
                error: `HTTP error! status: ${response.status}`
            };
        }

        const html = await response.text();
        const parser = new DOMParser();
        const doc = parser.parseFromString(html, "text/html");

        return doc.querySelectorAll(selector).length;
    } catch (e) {
        console.error(e);
    }
}


