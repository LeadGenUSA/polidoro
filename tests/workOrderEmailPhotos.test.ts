import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWorkOrderEmailVariants,
  getWorkOrderEmailRecipients,
} from '../supabase/functions/_shared/work-order-email-photos.ts';

test('Mike and info receive the photo email and Diane receives a separate copy', () => {
  const recipients = getWorkOrderEmailRecipients('office@example.com');
  assert.deepEqual(recipients.photoRecipients, [
    'mike@bigcityplumbing.com',
    'info@bigcityplumbing.com',
    'office@example.com',
  ]);
  assert.deepEqual(recipients.noPhotoRecipients, ['diane@bigcityplumbing.com']);
});

test('Diane is never added to the photo email through the optional recipient field', () => {
  const recipients = getWorkOrderEmailRecipients('Diane@bigcityplumbing.com');
  assert.equal(recipients.photoRecipients.includes('Diane@bigcityplumbing.com'), false);
  assert.deepEqual(recipients.noPhotoRecipients, ['diane@bigcityplumbing.com']);
});

test('the photo email embeds its pictures and Diane’s copy has no pictures or links', () => {
  const photoUrl = 'https://example.com/work-order-photo.jpg';
  const variants = buildWorkOrderEmailVariants('<main>Before__PHOTOS__After</main>', [{
    url: photoUrl,
    contentId: 'work-order-photo-1',
    attachment: {
      filename: 'work-order-photo-1.jpg',
      content: 'aW1hZ2U=',
      content_type: 'image/jpeg',
      content_id: 'work-order-photo-1',
    },
  }]);

  assert.ok(variants.photoHtml.includes('src="cid:work-order-photo-1"'));
  assert.ok(variants.photoHtml.includes(photoUrl));
  assert.equal(variants.photoAttachments.length, 1);
  assert.equal(variants.photoAttachments[0].content, 'aW1hZ2U=');
  assert.equal(variants.noPhotoHtml, '<main>BeforeAfter</main>');
  assert.equal(variants.noPhotoHtml.includes(photoUrl), false);
  assert.equal(variants.noPhotoHtml.includes('<img'), false);
});

test('a photo that cannot be embedded remains available by its external image and link', () => {
  const photoUrl = 'https://example.com/fallback-photo.jpg';
  const variants = buildWorkOrderEmailVariants('__PHOTOS__', [{ url: photoUrl }]);
  assert.ok(variants.photoHtml.includes(`src="${photoUrl}"`));
  assert.ok(variants.photoHtml.includes(`href="${photoUrl}"`));
  assert.equal(variants.photoAttachments.length, 0);
});
