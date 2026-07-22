# PickPoint Backend — Flat Structure (GitHub-Upload-Safe)

## Why this version exists
Your GitHub web upload flattened every file (and even dropped `app.js`
entirely) because dragging a nested folder into GitHub's web uploader
doesn't reliably preserve sub-folders. This version has **all 39 files
sitting directly at the repository root** — no `src/`, no `migrations/`
sub-folder — so there is nothing left for an upload tool to flatten
incorrectly. Every `require('./something')` now points to a same-directory
file.

**Every model, controller, route, and service is still its own separate
file** — that requirement is unchanged. The only difference is there are no
sub-folders.

## How to fix your GitHub repo
1. Go to your `PickPoint` repository on GitHub
2. Delete all the currently uploaded files (select them all → Delete)
   — or simplest: delete the whole repo and create a fresh empty one
3. Extract this ZIP on your computer
4. On the GitHub repo page, click "uploading an existing file"
5. Drag **all 39 files from inside this ZIP** (not a folder — the files
   themselves) into the browser upload box
6. Commit the changes
7. Confirm on the repo's file listing page that `app.js`, `server.js`,
   `package.json`, and all the `.model.js` / `.controller.js` /
   `.service.js` files are visible directly on the main file list (not
   inside any folder link)

## Redeploy on Render
1. Go to your Render dashboard → your `pickpoint-backend` service
2. Click "Manual Deploy" → "Deploy latest commit"
3. Watch the Logs tab — you should now see:
   ```
   Redis connected
   PickPoint backend running on port 5000
   ```
4. Re-run migrations in the Shell tab: `npm run migrate`
   (this now looks for numbered `.sql` files in this same flat folder)

## Local testing (if you ever install Flutter/Node locally)
```bash
npm install
cp .env.example .env    # fill in DATABASE_URL, REDIS_URL, etc.
npm run migrate
npm run dev
```

## File list (all flat, root level)
```
server.js, app.js, package.json, .env.example
db.js, redis.js, runMigrations.js
User.model.js, SavedAddress.model.js, Driver.model.js, Ride.model.js,
  Transaction.model.js, Review.model.js
auth.controller.js, user.controller.js, ride.controller.js,
  driver.controller.js, payment.controller.js
auth.routes.js, user.routes.js, ride.routes.js, driver.routes.js,
  payment.routes.js
redis.service.js, googleMaps.service.js, fare.service.js, otp.service.js,
  dispatch.service.js, payment.service.js, jazzcash.service.js,
  easypaisa.service.js
auth.middleware.js, errorHandler.middleware.js, validate.middleware.js
socket.handler.js
jwt.util.js, response.util.js
001_create_users.sql ... 006_create_reviews.sql
```
