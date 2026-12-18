#!/usr/bin/env bash
set -euo pipefail

SKILL_ID="130"
SKILL_SLUG="dvo-terraform-opentofu-modules"
REPO_URL="https://github.com/vbc-official/dvo-terraform-opentofu-modules.git"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

show_help() {
  cat <<EOF
Usage: bash scripts/quickstart.sh [--info | --inputs | --checklist | --template FILE | --validate FILE | --install DIR]
Skill: [${SKILL_ID}] ${SKILL_SLUG}
EOF
}

show_info() {
  printf 'Skill ID: %s\n' "${SKILL_ID}"
  printf 'Slug:     %s\n' "${SKILL_SLUG}"
  printf 'Repo:     %s\n' "${REPO_URL}"
}

show_inputs() {
  printf 'Required inputs for %s:\n' "${SKILL_SLUG}"
  printf '  - %s: %s\n' "Target Cloud & Providers" "Cloud providers (AWS, GCP, Azure, Cloudflare) and required provider version constraints."
  printf '  - %s: %s\n' "State Backend" "Remote backend type, bucket/container name, encryption key, and locking mechanism."
  printf '  - %s: %s\n' "Module Scope" "Resources to encapsulate, exposed inputs/outputs, and tagging conventions."
  printf '  - %s: %s\n' "CI/CD Execution Model" "OIDC workload identity, plan-on-PR, and manual approval for apply."
}

show_checklist() {
  printf 'Verification checklist for %s:\n' "${SKILL_SLUG}"
  printf '%s\n' "1. [ ] Version-pinned Terraform/OpenTofu module with variables, outputs, and validations"
  printf '%s\n' "2. [ ] Remote encrypted backend configuration with state locking"
  printf '%s\n' "3. [ ] CI pipeline running fmt, validate, tflint, security scan, and PR plan output"
  printf '%s\n' "4. [ ] Refactored state using moved blocks where applicable with clean zero-diff plan"
}

MODE="${1:---info}"
case "${MODE}" in
  --help|-h) show_help ;;
  --info) show_info ;;
  --inputs) show_inputs ;;
  --checklist) show_checklist ;;
  --template)
    OUT_FILE="${2:-input-template.json}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --template "${OUT_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --template "${OUT_FILE}"; fi
    ;;
  --validate)
    IN_FILE="${2:?Missing input JSON file path}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --validate "${IN_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --validate "${IN_FILE}"; fi
    ;;
  --install)
    TARGET_DIR="${2:-.agents/skills/${SKILL_SLUG}}"
    git clone "${REPO_URL}" "${TARGET_DIR}"
    ;;
  *)
    show_help
    exit 1
    ;;
esac
