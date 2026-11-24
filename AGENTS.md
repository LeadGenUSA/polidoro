# Architecture rules

- Work order printing uses an explicit selected-photo list, filtered against the submission's image URLs; the default is text-only so printing never includes unselected photos or videos.
- Keep the photo-selection dialog separate from the submission card; both print buttons share it and email delivery remains independent.