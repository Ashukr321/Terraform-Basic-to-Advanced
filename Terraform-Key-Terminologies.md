# Terraform Key Terminologies

Quick reference for the core Terraform terms. Each term has a one-line meaning and, where it helps, a small HCL example.

## Core building blocks

| Term | Meaning |
|---|---|
| **IaC** | Infrastructure as Code: you manage and provision infrastructure through code instead of by hand. |
| **HCL** | HashiCorp Configuration Language, the language Terraform files are written in (`.tf`). |
| **Configuration** | The set of `.tf` files that describe the infrastructure you want. |
| **Root module** | The folder where you run `terraform` commands. Its `.tf` files form the main configuration. |
| **Block** | A unit of HCL: a type, optional labels, and a body in `{ }`. Examples: `resource`, `variable`, `provider`. |
| **Argument** | A `key = value` line inside a block, e.g. `cidr_block = "10.0.0.0/16"`. |
| **Attribute** | A value a resource exposes after it is created, e.g. `aws_vpc.main.id`. |
| **Expression** | Anything that computes a value: references, functions, conditionals, loops. |

## Providers

**Provider**: a plugin that lets Terraform talk to a platform's API (AWS, Azure, GCP, Kubernetes, GitHub…). Providers are downloaded from the **Terraform Registry** during `terraform init`.

```hcl
terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

provider "aws" {
  region = "ap-south-1"
}
```

## Resources and data sources

**Resource**: a piece of infrastructure that Terraform **creates and manages**.

```hcl
resource "aws_vpc" "main" {        # type = aws_vpc, local name = main
  cidr_block = "10.0.0.0/16"
}
```

**Data source**: **reads** information about something that already exists. Terraform does not manage it.

```hcl
data "aws_ami" "ubuntu" {
  most_recent = true
  owners      = ["099720109477"]
}
```

## Variables and outputs

| Term | Meaning |
|---|---|
| **Input variable** | A parameter of the configuration, declared with `variable`. Read it with `var.<name>`. |
| **Local value** | A named value computed inside the configuration, declared with `locals`. Read it with `local.<name>`. |
| **Output** | A value shown after `apply` or passed to a parent module, declared with `output`. |
| **`.tfvars` file** | A file that sets values for input variables, e.g. `terraform.tfvars` or `dev.tfvars`. |

```hcl
variable "env" {
  type    = string
  default = "dev"
}

locals {
  name = "app-${var.env}"
}

output "vpc_id" {
  value = aws_vpc.main.id
}
```

## State

| Term | Meaning |
|---|---|
| **State** (`terraform.tfstate`) | A JSON file that maps your configuration to the real resources. Terraform compares it with your code to decide what to change. |
| **Backend** | Where state is stored: `local` (the default) or remote (S3, Azure Blob, GCS, Terraform Cloud). |
| **State locking** | Stops two people from running `apply` at the same time and corrupting state (e.g. S3 with DynamoDB, or S3 native locking). |
| **Drift** | The difference between the real infrastructure and the state, caused by manual changes outside Terraform. |
| **Desired state vs current state** | Desired state = your code. Current state = what is actually running. Terraform makes current match desired. |

```hcl
terraform {
  backend "s3" {
    bucket = "my-tf-state"
    key    = "dev/terraform.tfstate"
    region = "ap-south-1"
  }
}
```

> Never edit the state file by hand and never commit it to Git. It can contain secrets.

## Modules

**Module**: a reusable folder of `.tf` files. Every configuration is a module. The one you run is the **root module**, and the ones it calls are **child modules**.

```hcl
module "vpc" {
  source = "./modules/vpc"
  cidr   = "10.0.0.0/16"
}
```

## Workflow commands

| Command | What it does |
|---|---|
| `terraform init` | Downloads providers and modules and sets up the backend. Run it first. |
| `terraform fmt` | Formats `.tf` files in the standard style. |
| `terraform validate` | Checks the syntax and internal consistency of the configuration. |
| `terraform plan` | Shows what Terraform **will** create, change, or destroy. Makes no changes. |
| `terraform apply` | Makes the changes shown in the plan. |
| `terraform destroy` | Deletes every resource managed by the configuration. |
| `terraform output` | Prints output values. |
| `terraform state list` / `show` | Lists or inspects resources in the state. |
| `terraform import` | Brings an existing resource under Terraform management. |

**Plan symbols:** `+` create, `-` destroy, `~` update in place, `-/+` destroy and recreate.

## Meta-arguments (work on any resource)

| Meta-argument | Purpose |
|---|---|
| `count` | Create N copies of a resource. |
| `for_each` | Create one copy per item in a map or set. |
| `depends_on` | Force an explicit dependency when Terraform can't infer it. |
| `provider` | Choose a specific provider configuration (alias). |
| `lifecycle` | Change behaviour: `create_before_destroy`, `prevent_destroy`, `ignore_changes`. |

## Other important terms

| Term | Meaning |
|---|---|
| **Dependency graph** | Terraform builds a graph from references between resources, so it knows the order of creation and can run independent steps in parallel. |
| **Idempotency** | Running `apply` again with no code changes makes no changes. |
| **Immutable infrastructure** | Replace resources instead of changing them in place. |
| **Provisioner** | Runs scripts on a resource after creation (`local-exec`, `remote-exec`). Use only as a last resort. |
| **Workspace** | Separate state files for the same configuration, e.g. `dev`, `staging`, `prod`. |
| **Taint / replace** | Force a resource to be recreated: `terraform apply -replace=<address>`. |
| **Resource address** | How Terraform names a resource, e.g. `aws_vpc.main` or `module.vpc.aws_subnet.public[0]`. |
| **`.terraform/` folder** | Local cache of downloaded providers and modules. Don't commit it. |
| **`.terraform.lock.hcl`** | Lock file that pins provider versions. **Do** commit it. |
| **Terraform Registry** | registry.terraform.io, the public catalogue of providers and modules. |
| **Terraform Cloud / HCP Terraform** | HashiCorp's hosted service for remote state, remote runs, and team workflows. |
| **OpenTofu** | Open-source fork of Terraform, created after HashiCorp changed Terraform's licence to BSL in 2023. |
