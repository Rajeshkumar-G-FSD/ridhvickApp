# RIDHVICK APPARELS website

A Next.js 14 + Firebase website for the RIDHVICK APPARELS six-brand B2B business.

## Included
- Responsive corporate homepage, mobile menu and shared navigation/footer (with an Admin login link).
- Brand pages for AVRO, PARQUE, REZON, WEAVORA, CREWON and VAYRO, with a product gallery per brand.
- Searchable catalogue with brand filter and PDF download.
- B2B enquiry form saved to Firestore.
- Admin panel (`/admin`): add product images from Google Drive links by brand and category, replace website images, manage enquiries.
- Responsive images: each device downloads a size that fits its screen.

## Firestore collections
| Collection | Document ID | What it holds |
|---|---|---|
| `admins` | The admin's Firebase Auth **User UID** | Who may use `/admin`. Add by hand in the console. |
| `products` | Auto-generated | One product image: `brand`, `category`, `name`, `description`, `imageUrl`, `sourceUrl`, `driveFileId`, `published`, `createdAt`, `updatedAt`. |
| `siteImages` | `home-hero`, `manufacturing`, `brand-avro`, `brand-parque`, `brand-rezon`, `brand-weavora`, `brand-crewon`, `brand-vayro` | Replacement website images: `imageUrl`, `sourceUrl`, `driveFileId`, `label`, `updatedAt`. |
| `enquiries` | Auto-generated | Contact form: `company`, `name`, `email`, `phone`, `brand`, `product`, `quantity`, `location`, `message`, `status`, `createdAt`. |

## Firebase setup (once)
1. Firebase Console › **Build › Firestore Database** › Create database (production mode).
2. Firestore › **Rules**: paste the contents of `firestore.rules` and Publish.
3. **Build › Authentication** › Get started › Sign-in method › enable **Email/Password**.
4. Authentication › **Users** › Add user (your admin email and password). Copy the **User UID**.
5. Firestore › **Data** › Start collection `admins` › Document ID = that User UID › add a field such as `email` (string) › Save.
6. Authentication › Settings › **Authorized domains**: add your live domain (for example the Vercel domain). `localhost` is already there.

## Run locally
1. Install Node.js 20 or newer.
2. Run `npm install`, then `npm run dev`; open http://localhost:3000. Admin is at `/admin` (also linked from the footer).

## Adding images from Google Drive
1. In Google Drive, right-click the image › Share › General access: **Anyone with the link** › Copy link.
2. In `/admin` › Product images, choose the brand and category, paste one or more links (one per line) and click Add.
3. The images appear on that brand's page, in its category, and in the catalogue straight away.
4. Website images (homepage banner, manufacturing photo, brand covers) are replaced under Admin › Website images.

Folder links do not work; use the link of each image file.

## Deploy to Vercel
1. Import the GitHub repository into Vercel; framework preset is Next.js. No environment variables are needed.
2. Add the Vercel domain to Firebase Authentication › Settings › Authorized domains.

## Important production setup
- The Firebase web config in `lib/firebase.js` is public by design; data is protected by `firestore.rules`. Optionally restrict the API key to your domains in Google Cloud Console › Credentials.
- Enable email confirmation / secure password policy as appropriate.
- Only add trusted people to the `admins` collection.
- Configure database backups and test enquiry submissions before launch.
- Replace illustrative stock photography with approved RIDHVICK product/factory photographs and confirm all product specifications, certifications, capacity claims and contact details before publishing.
- Product catalogue PDF is a starter overview; replace with approved brand-wise catalogues when available.

