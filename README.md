# Reusable Terraform and OpenTofu Infrastructure-as-Code Modules (Xây dựng Module Infrastructure-as-Code với Terraform và OpenTofu)

> **Category / Danh mục:** Cloud, DevOps & Platform | **Repository:** `vbc-official/dvo-terraform-opentofu-modules` | **License:** MIT

- **EN:** Architects modular, state-safe Terraform and OpenTofu infrastructure code with remote state locking, strict variable validation, and automated plan/apply gates.
- **VI:** **Xây dựng Module Infrastructure-as-Code với Terraform và OpenTofu** - Thiết kế hạ tầng Terraform và OpenTofu dạng module tái sử dụng, khóa remote state an toàn, kiểm tra biến đầu vào chặt chẽ và cổng phê duyệt plan/apply tự động.

---

## 1. Overview & Core Capabilities / Tổng quan & Chức năng

This bilingual SEO skill equips AI agents and practitioners with a complete, repeatable execution workflow for **Reusable Terraform and OpenTofu Infrastructure-as-Code Modules** (**Xây dựng Module Infrastructure-as-Code với Terraform và OpenTofu**):
1. **Input Schema Enforcement / Kiểm tra đầu vào:** Validates 4 required input fields before execution begins.
2. **Structured 5-Step Workflow / Quy trình 5 bước chuẩn:** Guides execution from discovery and standards checks through final deliverable generation.
3. **Guardrails & Quality Gate / Kiểm soát chất lượng:** Enforces domain rules, highlights common failure modes, and provides a 4-item verification checklist.

## 2. When to Use & Sample Prompts / Khi nào sử dụng & Câu lệnh mẫu

- Infrastructure is provisioned manually in cloud consoles or via monolithic root modules with huge blast radius.
- Teams need reusable, versioned IaC modules for VPCs, Kubernetes clusters, databases, or IAM roles.
- Preventing state corruption, accidental resource destruction, and configuration drift across environments.

**Sample Prompts (EN / VI):**
- *"Use `dvo-terraform-opentofu-modules` to execute Reusable Terraform and OpenTofu Infrastructure-as-Code Modules for my current project."*
- *"Áp dụng skill `dvo-terraform-opentofu-modules` (Xây dựng Module Infrastructure-as-Code với Terraform và OpenTofu) cho dự án hiện tại và xuất checklist nghiệm thu."*
- *"Generate the required input template and verification checklist for Reusable Terraform and OpenTofu Infrastructure-as-Code Modules."*

## 3. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn

- Keep root modules thin and environment-scoped; encapsulate reusable patterns in versioned child modules.
- Always store state remotely with encryption at rest and state locking (S3+Lockfile/DynamoDB, GCS, or Terraform Cloud).
- Use explicit variable types, validation blocks, and lifecycle prevent_destroy on stateful resources.

## 4. Required Inputs / Dữ liệu đầu vào

| Input Field | Requirement & Format |
| :--- | :--- |
| **Target Cloud & Providers** | Cloud providers (AWS, GCP, Azure, Cloudflare) and required provider version constraints. |
| **State Backend** | Remote backend type, bucket/container name, encryption key, and locking mechanism. |
| **Module Scope** | Resources to encapsulate, exposed inputs/outputs, and tagging conventions. |
| **CI/CD Execution Model** | OIDC workload identity, plan-on-PR, and manual approval for apply. |

**Sample JSON Payload (`input.json`):**
```json
{
  "Target Cloud & Providers": "<Cloud providers (AWS, GCP, Azure, Cloudflare) an>",
  "State Backend": "<Remote backend type, bucket/container name, encr>",
  "Module Scope": "<Resources to encapsulate, exposed inputs/outputs>",
  "CI/CD Execution Model": "<OIDC workload identity, plan-on-PR, and manual a>"
}
```

## 5. Step-by-Step Workflow / Quy trình thực hiện từng bước

### Step 1: Design Module Interface and Directory Layout
  - Structure standard files: main.tf, variables.tf, outputs.tf, versions.tf, and README.md.
  - Pin required_version and required_providers with pessimistic constraints (~>) in versions.tf.

### Step 2: Configure Remote State and Environment Isolation
  - Set up separate state files per environment and component (networking, data, compute) to limit blast radius.
  - Enable encryption and state locking on the backend configuration.

### Step 3: Implement Guardrails and Validation
  - Add validation blocks on critical variables (CIDRs, environment names, instance sizes) and mark secrets sensitive = true.
  - Apply lifecycle { prevent_destroy = true } on databases, KMS keys, and stateful storage buckets.

### Step 4: Add Automated Static Analysis and Testing
  - Run terraform fmt -check, terraform validate, tflint, and tfsec/checkov in CI.
  - Write native terraform test / tofu test assertions or ephemeral integration tests for modules.

### Step 5: Establish Plan-Review-Apply Pipeline
  - Generate saved plan files on pull requests and post concise plan summaries as PR comments.
  - Execute apply only from protected main branches after human approval using OIDC short-lived credentials.

## 6. Rules, Formulas & Guardrails / Quy tắc & Định mức kiểm soát

- Blast-radius rule: split state by lifecycle cadence (foundation/VPC vs data/RDS vs app/ECS) rather than one state per account.
- Zero static cloud keys in CI: authenticate via OIDC / Workload Identity Federation.
- Use moved {} blocks when refactoring resource addresses to avoid destructive recreate operations.

## 7. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu

### Common Pitfalls to Avoid
- [!] Using count instead of for_each on lists of resources, causing cascading recreations when an element is removed from the middle.
- [!] Storing terraform.tfstate locally or without locking, leading to concurrent apply corruption.
- [!] Hardcoding environment names or account IDs inside reusable modules instead of passing them as variables.

### Verification Checklist
- [ ] Version-pinned Terraform/OpenTofu module with variables, outputs, and validations
- [ ] Remote encrypted backend configuration with state locking
- [ ] CI pipeline running fmt, validate, tflint, security scan, and PR plan output
- [ ] Refactored state using moved blocks where applicable with clean zero-diff plan

## 8. Installation & Repository Layout / Hướng dẫn Cài đặt & Cấu trúc Kho

### Quick Install / Cài đặt nhanh
```bash
git clone https://github.com/vbc-official/dvo-terraform-opentofu-modules.git
```

- **Antigravity Plugin:** Copy this repository into `%USERPROFILE%\.gemini\config\plugins\dvo-terraform-opentofu-modules` (Windows) or `~/.gemini/config/plugins/dvo-terraform-opentofu-modules` (macOS/Linux).
- **Standalone Skill (Antigravity / Claude Code / Codex / Cursor / Gemini CLI):** Copy `skills/dvo-terraform-opentofu-modules/` into `.agents/skills/dvo-terraform-opentofu-modules` or `.claude/skills/dvo-terraform-opentofu-modules`.

### Repository Layout / Cấu trúc tệp
```text
dvo-terraform-opentofu-modules/
├── SKILL.md                              # Bilingual EN/VI agent instruction specification
├── skills/dvo-terraform-opentofu-modules/SKILL.md         # Plugin-compatible skill path
├── plugin.json                           # Antigravity plugin manifest
├── README.md                             # Bilingual EN/VI user & SEO guide
└── assets/icon.svg
```

## License / Giấy phép

MIT License - Copyright (c) 2026 Vietnam Enterprise Community Development Co., Ltd. (VBC).
