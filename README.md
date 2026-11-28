# Whisky
Keeping tabs on whisk(e)y at: https://whisky.gregannandale.com

## Dev

```
asdf install
bundle install
```

```
bundle exec jekyll serve
```

```
http://127.0.0.1:4000
```

## Deploy

Deployed via Cloudflare Pages.

## Adding a region

Create `_regions/<name>.md`:

```yaml
---
title: South African

tried:
  - name: Some Whisky
    rating: 2
    owned: true
    link: https://example.com  # optional, defaults to a Master of Malt search

to_try:
  - name: Another Whisky
---
```
