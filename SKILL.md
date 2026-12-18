---
name: dvo-terraform-opentofu-modules
description: >-
  Use when: Infrastructure is provisioned manually in cloud consoles or via monolithic root modules with huge blast radius. Architects modular, state-safe Terraform and OpenTofu infrastructure code with remote state locking, strict variable validation, and automated plan/apply gates. Produces: Version-pinned Terraform/OpenTofu module with variables, outputs, and validations. | Kích hoạt khi cần: Xây dựng Module Infrastructure-as-Code với Terraform và OpenTofu - Thiết kế hạ tầng Terraform và OpenTofu dạng module tái sử dụng, khóa remote state an toàn, kiểm tra biến đầu vào chặt chẽ và cổng phê duyệt plan/apply tự động..
---

# Reusable Terraform and OpenTofu Infrastructure-as-Code Modules (Xây dựng Module Infrastructure-as-Code với Terraform và OpenTofu)

> **Language Rule / Quy tắc ngôn ngữ:** Respond in the user's language (English or Vietnamese) or bilingually when requested.
> **Category / Danh mục:** Cloud, DevOps & Platform | **Repository:** `vbc-official/dvo-terraform-opentofu-modules`
> **VI Summary:** Thiết kế hạ tầng Terraform và OpenTofu dạng module tái sử dụng, khóa remote state an toàn, kiểm tra biến đầu vào chặt chẽ và cổng phê duyệt plan/apply tự động.

## 1. When to Use / Khi nào kích hoạt
- Infrastructure is provisioned manually in cloud consoles or via monolithic root modules with huge blast radius.
- Teams need reusable, versioned IaC modules for VPCs, Kubernetes clusters, databases, or IAM roles.
- Preventing state corruption, accidental resource destruction, and configuration drift across environments.

## 2. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn
- Keep root modules thin and environment-scoped; encapsulate reusable patterns in versioned child modules.
- Always store state remotely with encryption at rest and state locking (S3+Lockfile/DynamoDB, GCS, or Terraform Cloud).
- Use explicit variable types, validation blocks, and lifecycle prevent_destroy on stateful resources.

## 3. Required Inputs / Dữ liệu đầu vào
| Input Field | Requirement & Format |
| :--- | :--- |
| **Target Cloud & Providers** | Cloud providers (AWS, GCP, Azure, Cloudflare) and required provider version constraints. |
| **State Backend** | Remote backend type, bucket/container name, encryption key, and locking mechanism. |
| **Module Scope** | Resources to encapsulate, exposed inputs/outputs, and tagging conventions. |
| **CI/CD Execution Model** | OIDC workload identity, plan-on-PR, and manual approval for apply. |

## 4. Step-by-Step Workflow / Quy trình thực hiện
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

## 5. Rules, Formulas & Guardrails / Quy tắc kiểm soát
- Blast-radius rule: split state by lifecycle cadence (foundation/VPC vs data/RDS vs app/ECS) rather than one state per account.
- Zero static cloud keys in CI: authenticate via OIDC / Workload Identity Federation.
- Use moved {} blocks when refactoring resource addresses to avoid destructive recreate operations.

## 6. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu
### Common Pitfalls to Avoid
- [!] Using count instead of for_each on lists of resources, causing cascading recreations when an element is removed from the middle.
- [!] Storing terraform.tfstate locally or without locking, leading to concurrent apply corruption.
- [!] Hardcoding environment names or account IDs inside reusable modules instead of passing them as variables.

### Verification Checklist
- [ ] Version-pinned Terraform/OpenTofu module with variables, outputs, and validations
- [ ] Remote encrypted backend configuration with state locking
- [ ] CI pipeline running fmt, validate, tflint, security scan, and PR plan output
- [ ] Refactored state using moved blocks where applicable with clean zero-diff plan
