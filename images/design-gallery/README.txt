CLOTHED - CLOTH DESIGN PHOTO SLIDER

ADD YOUR LOCAL PHOTOS
1. Open the folder: images/design-gallery/
2. Add your 10 JPG photos using these filenames (or update the image value in js/main.js):

   design-01.jpg through design-10.jpg

EDIT EACH PHOTO TITLE IN VS CODE
1. Open js/main.js.
2. Search for: EDIT THESE 10 ITEMS IN VS CODE
3. Edit the title value for the photo you want to rename. Example:

   { title: "My New Photo Title", image: "design-01.jpg" },

4. Save js/main.js and refresh the website. The title appears below its matching photo.

Each gallery item has its own title and image filename. You can change the title without changing the image filename. All photos load from this local folder; no online photo URLs are used.

If a photo has not been added yet, a placeholder appears until its matching local image is added.
