---
title: Git Workflow
---

# Git Workflow

## Basic Commands

Clone the repository:

```bash
git clone https://github.com/user/repo.git
```

Create a new branch:

```bash
git checkout -b feature/new-feature
```

Commit your changes:

```bash
git add .
git commit -m "feat: add new feature"
```

Push to remote:

```bash
git push origin feature/new-feature
```

## Pull Request

After pushing, create a pull request on GitHub. The team will review your code before merging into the main branch.

## Merge vs Rebase

Use `git merge` to combine branches with a merge commit. Use `git rebase` to replay commits on top of another branch for a cleaner history.

For more details, see the [Git documentation](https://git-scm.com/doc).
