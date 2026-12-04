# Terraform ki key terminologies

Core Terraform terms ka quick reference. Har term ka ek line ka meaning hai aur jahan zaroorat ho wahan chhota sa HCL example bhi diya hai.

## Core building blocks

| Term | Meaning |
|---|---|
| **IaC** | Infrastructure as Code: aap infrastructure ko haath se banane ke bajay code ke through manage aur provision karte ho. |
| **HCL** | HashiCorp Configuration Language, wo language jisme Terraform files likhi jaati hain (`.tf`). |
| **Configuration** | `.tf` files ka set jo batata hai ki aapko kaisa infrastructure chahiye. |
| **Root module** | Wo folder jahan aap `terraform` commands run karte ho. Iski `.tf` files main configuration banati hain. |
| **Block** | HCL ki ek unit: ek type, optional labels, aur `{ }` ke andar body. Examples: `resource`, `variable`, `provider`. |
| **Argument** | Block ke andar ek `key = value` line, jaise `cidr_block = "10.0.0.0/16"`. |
| **Attribute** | Wo value jo resource create hone ke baad expose karta hai, jaise `aws_vpc.main.id`. |
| **Expression** | Koi bhi cheez jo value compute karti hai: references, functions, conditionals, loops. |

## Providers

**Provider**: ek plugin jo Terraform ko kisi platform ki API se baat karne deta hai (AWS, Azure, GCP, Kubernetes, GitHub…). Providers `terraform init` ke time **Terraform Registry** se download hote hain.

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

**Resource**: infrastructure ka ek piece jo Terraform **create aur manage karta hai**.

```hcl
resource "aws_vpc" "main" {        # type = aws_vpc, local name = main
  cidr_block = "10.0.0.0/16"
}
```

**Data source**: kisi aisi cheez ki information **read karta hai** jo pehle se exist karti hai. Terraform use manage nahi karta.

```hcl
data "aws_ami" "ubuntu" {
  most_recent = true
  owners      = ["099720109477"]
}
```

## Variables and outputs

| Term | Meaning |
|---|---|
| **Input variable** | Configuration ka parameter, `variable` se declare hota hai. Isse `var.<name>` se read karo. |
| **Local value** | Configuration ke andar compute ki hui named value, `locals` se declare hoti hai. Isse `local.<name>` se read karo. |
| **Output** | Wo value jo `apply` ke baad dikhti hai ya parent module ko pass hoti hai, `output` se declare hoti hai. |
| **`.tfvars` file** | Wo file jo input variables ki values set karti hai, jaise `terraform.tfvars` ya `dev.tfvars`. |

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
| **State** (`terraform.tfstate`) | Ek JSON file jo aapki configuration ko real resources se map karti hai. Terraform ise aapke code se compare karke decide karta hai ki kya change karna hai. |
| **Backend** | Jahan state store hoti hai: `local` (default) ya remote (S3, Azure Blob, GCS, Terraform Cloud). |
| **State locking** | Do logon ko ek saath `apply` chalane se rokta hai taaki state corrupt na ho (jaise S3 with DynamoDB, ya S3 native locking). |
| **Drift** | Real infrastructure aur state ke beech ka difference, jo Terraform ke bahar manual changes se aata hai. |
| **Desired state vs current state** | Desired state = aapka code. Current state = jo actually chal raha hai. Terraform current ko desired ke match karata hai. |

```hcl
terraform {
  backend "s3" {
    bucket = "my-tf-state"
    key    = "dev/terraform.tfstate"
    region = "ap-south-1"
  }
}
```

> State file ko kabhi haath se edit mat karo aur kabhi Git mein commit mat karo. Usme secrets ho sakte hain.

## Modules

**Module**: `.tf` files ka ek reusable folder. Har configuration ek module hoti hai. Jo aap run karte ho wo **root module** hai, aur jinhe wo call karta hai wo **child modules** hain.

```hcl
module "vpc" {
  source = "./modules/vpc"
  cidr   = "10.0.0.0/16"
}
```

## Workflow commands

| Command | What it does |
|---|---|
| `terraform init` | Providers aur modules download karta hai aur backend set up karta hai. Sabse pehle ye run karo. |
| `terraform fmt` | `.tf` files ko standard style mein format karta hai. |
| `terraform validate` | Configuration ki syntax aur internal consistency check karta hai. |
| `terraform plan` | Dikhata hai ki Terraform kya create, change ya destroy **karega**. Koi change nahi karta. |
| `terraform apply` | Plan mein dikhaye gaye changes ko kar deta hai. |
| `terraform destroy` | Configuration se managed har resource ko delete kar deta hai. |
| `terraform output` | Output values print karta hai. |
| `terraform state list` / `show` | State ke resources ko list ya inspect karta hai. |
| `terraform import` | Pehle se exist karne wale resource ko Terraform management mein le aata hai. |

**Plan symbols:** `+` create, `-` destroy, `~` update in place, `-/+` destroy karke recreate.

## Meta-arguments (kisi bhi resource pe kaam karte hain)

| Meta-argument | Purpose |
|---|---|
| `count` | Resource ki N copies banata hai. |
| `for_each` | Map ya set ke har item ke liye ek copy banata hai. |
| `depends_on` | Jab Terraform khud dependency infer nahi kar paata tab explicit dependency force karta hai. |
| `provider` | Ek specific provider configuration (alias) choose karta hai. |
| `lifecycle` | Behaviour badalta hai: `create_before_destroy`, `prevent_destroy`, `ignore_changes`. |

## Other important terms

| Term | Meaning |
|---|---|
| **Dependency graph** | Terraform resources ke beech ke references se ek graph banata hai, taaki use creation ka order pata ho aur independent steps parallel mein chala sake. |
| **Idempotency** | Code mein bina change kiye `apply` dobara chalane par koi change nahi hota. |
| **Immutable infrastructure** | Resources ko in place change karne ke bajay replace karna. |
| **Provisioner** | Resource create hone ke baad us par scripts chalata hai (`local-exec`, `remote-exec`). Sirf last resort ke taur par use karo. |
| **Workspace** | Same configuration ke liye alag state files, jaise `dev`, `staging`, `prod`. |
| **Taint / replace** | Kisi resource ko force karke recreate karna: `terraform apply -replace=<address>`. |
| **Resource address** | Terraform resource ko jis naam se refer karta hai, jaise `aws_vpc.main` ya `module.vpc.aws_subnet.public[0]`. |
| **`.terraform/` folder** | Download kiye gaye providers aur modules ka local cache. Isse commit mat karo. |
| **`.terraform.lock.hcl`** | Lock file jo provider versions ko pin karti hai. Ise **zaroor** commit karo. |
| **Terraform Registry** | registry.terraform.io, providers aur modules ka public catalogue. |
| **Terraform Cloud / HCP Terraform** | HashiCorp ki hosted service remote state, remote runs aur team workflows ke liye. |
| **OpenTofu** | Terraform ka open-source fork, jo 2023 mein HashiCorp ke Terraform ki licence BSL karne ke baad bana. |
