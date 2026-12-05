# ClothWeb — Google Drive and Google Sheets Setup

This version uses **Google Apps Script** as a bridge. It does not need Firebase,
Supabase, MySQL, or another database.

## What is saved

- **Quiz Results** tab in Google Sheets: date, student name, year, course/section,
  score, total questions, and percentage.
- **Design Submissions** tab in Google Sheets: date, student details, design
  title, technique, description, original filename, and the Drive file link.
- **Google Drive folder** named `ClothWeb Design Activity Uploads`: uploaded
  design photos.

The Drive folder and spreadsheet are private to the Google account that creates
the Apps Script project. Do not change their sharing settings to public unless
you have a clear reason and permission to publish student work.

## Part 1 — Create the Google storage

1. Sign in to the Google account that should own the student records.
2. Open <https://script.google.com/> and choose **New project**.
3. Open the `google-apps-script/Code.gs` file included in this website ZIP.
4. Copy all its code into the Apps Script editor, replacing the sample code.
5. Save the project with a name such as `ClothWeb Google Connector`.
6. In the function selector, choose `setupClothWeb` and click **Run**.
7. Google will ask you to authorize access to Google Sheets and Google Drive.
   Review the permissions and authorize using the account that should own the
   records.
8. After it finishes, open the execution log. It will show the new spreadsheet
   and Drive folder links. Keep both private.

The setup creates two spreadsheet tabs: `Quiz Results` and
`Design Submissions`.

## Part 2 — Deploy the connector

1. In Apps Script, click **Deploy → New deployment**.
2. Select the gear icon and choose **Web app**.
3. Set **Execute as** to **Me** (the account that owns the Drive folder and Sheet).
4. Set **Who has access** to **Anyone** so students can submit without signing
   in to your Google account. This makes the web endpoint publicly reachable.
5. Click **Deploy**, complete any authorization prompts, and copy the Web app
   URL ending in `/exec`.

Important: because the endpoint accepts submissions from website visitors, it
can receive spam or unwanted data. Do not collect passwords, home addresses,
phone numbers, or other sensitive information. Keep the Sheet and Drive folder
private. For a public production website, add stronger access controls and
abuse protection before collecting real student records.

## Part 3 — Connect the website

1. Open `js/config.js` in the ClothWeb folder.
2. Replace `PASTE_YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL_HERE` with the Web app
   URL you copied. Keep the quotation marks.
3. Save the file and upload the updated website to your hosting service.
4. Test one quiz attempt and one design upload. Check both spreadsheet tabs and
   the Drive folder.

Example:

```js
window.CLOTHWEB_APPS_SCRIPT_URL =
  "https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec";
```

If you replace or change `Code.gs`, you MUST publish the change:
open **Deploy → Manage deployments → Edit** (pencil icon), choose **New version**,
and click **Deploy**. Keep the same deployment and `/exec` URL where possible.
Then test a quiz and check the `Quiz Results` tab. The updated script now creates
that tab automatically if it is missing.

## Important notes

- The site keeps a local quiz history and a small set of local design previews
  as a convenience. The shared class records are stored in Google Sheets and
  Google Drive.
- The website sends a cross-origin request using `text/plain` to avoid a browser
  CORS preflight. The browser cannot read Google's server-side response in this
  mode, so a message that the request was sent is not proof that the file was
  saved. Always check Apps Script → Executions, the Sheet, and the Drive folder
  during testing. If no execution appears, verify the exact `/exec` URL and
  redeploy the Web App with access set to Anyone.
- Google Apps Script and Drive have usage quotas and file-size limits. The site
  compresses design images before upload. If uploads fail, try a smaller image
  and check Apps Script **Executions** for errors.
- Keep student data private and follow your school's data privacy rules. Tell
  students what information is collected and who can access it.
