   'use strict';

    const canvas = document.getElementById("visibleCanvas");
    const context = canvas.getContext("2d");

    const blue = document.getElementById("blue");
    const fileBrowser = document.getElementById("fileBrowser");

    fileBrowser.addEventListener("change", function (e) {
        const reader = new FileReader();

        reader.addEventListener("load", function (e) {
            const dataUrl = e.target.result;
            const img = document.createElement("img");

            img.addEventListener("load", function () {
                canvas.width = img.naturalWidth;
                canvas.height = img.naturalHeight;
                context.drawImage(img, 0, 0);
            });

            img.src = dataUrl;
        });

        reader.readAsDataURL(e.target.files[0]);
    });

    blue.addEventListener("click", function () {
        const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;

        for (let i = 0; i < data.length; i += 4) {
            data[i]     = 0; 
            data[i + 1] = 0; 
     
        }

        context.putImageData(imageData, 0, 0);
    });