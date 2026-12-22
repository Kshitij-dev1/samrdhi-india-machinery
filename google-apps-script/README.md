# Google Sheets enquiry endpoint

The live GitHub Pages site is static. This Apps Script endpoint appends enquiry form submissions to a Google Sheet without exposing Sheets credentials in the website.

## Set up the Sheet

1. Create or choose a Google Sheet for enquiries.
2. Copy its ID from the URL. It is the part between `/d/` and `/edit`.
3. In Apps Script, create a project and paste in `Code.gs`.
4. Replace `PASTE_SHEET_ID_HERE` with the Sheet ID, then save.
5. Deploy as a **Web app**, set **Execute as** to your account, and set access to **Anyone** so the public website can submit enquiries. Approve the requested access.
6. Copy the deployed web app URL ending in `/exec` and provide it so it can be set in `assets/js/site.js` as `googleSheetEndpoint`.

## Format the Enquiries tab

After replacing the script code, choose `formatEnquiriesSheet` in the Apps Script function menu and click **Run** once. It styles the header, required columns, alternating rows, filter, frozen header and key column widths. Then update the existing web app deployment to a new version so future submissions keep the same formatting.

The first submission creates the `Enquiries` tab and its column headings. The deployment URL is public; keep the Sheet itself private and do not put any Google credentials in this repository.
