const galleryDataUrl = new URL("gallery.json", document.currentScript.src);
const picturePanels = document.querySelector(".picture-panels");
const galleryStatus = document.querySelector(".gallery-status");
const pictureDialog = document.querySelector(".picture-dialog");
const pictureDialogImage = document.querySelector(".picture-dialog-image");
const pictureDialogTitle = document.querySelector("#picture-dialog-title");
const pictureDialogDescription = pictureDialog.querySelector("p");

function createPicturePanel(picture) {
    const panel = document.createElement("button");
    panel.className = "picture-panel";
    panel.type = "button";
    panel.setAttribute("aria-label", picture.title);

    const image = document.createElement("img");
    image.src = picture.image;
    image.alt = "";
    image.loading = "lazy";

    const title = document.createElement("span");
    title.textContent = picture.title;

    panel.append(image, title);
    panel.addEventListener("click", () => {
        pictureDialogImage.src = picture.image;
        pictureDialogImage.alt = picture.title;
        pictureDialogTitle.textContent = picture.title;
        pictureDialogDescription.textContent = picture.description;
        pictureDialog.showModal();
    });

    return panel;
}

async function loadPictures() {
    const response = await fetch(galleryDataUrl);
    if (!response.ok) {
        throw new Error(`写真情報の読み込みに失敗しました: ${response.status}`);
    }

    const pictures = await response.json();
    if (!Array.isArray(pictures)) {
        throw new Error("写真情報の形式が正しくありません。");
    }

    pictures.forEach((picture) => {
        picturePanels.append(createPicturePanel(picture));
    });

    galleryStatus.hidden = true;
}

loadPictures().catch((error) => {
    console.error(error);
    galleryStatus.textContent = "写真の読み込みに失敗しました。ページを再読み込みしてください。";
});

pictureDialog.addEventListener("click", (event) => {
    if (event.target === pictureDialog) {
        pictureDialog.close();
    }
});
