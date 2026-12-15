# Architecture rules

- Work order printing uses an explicit selected-photo list, filtered against the submission's image URLs; the default is text-only so printing never includes unselected photos or videos.
- Keep the photo-selection dialog separate from the submission card; both print buttons share it and email delivery remains independent.
- Memberships use a separate admin-only table and TanStack Query add/edit screen; records never imply a payment, renewal or public signup, so staff enter actual dates and amounts.
- Admin sign-in uses password authentication and admin-role authorization without Turnstile; keep Turnstile on admin signup and public form submissions.