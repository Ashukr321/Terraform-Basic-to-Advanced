# Terraform की मुख्य शब्दावली

Terraform के मुख्य शब्दों का quick reference। हर term का एक लाइन में मतलब दिया गया है और जहाँ ज़रूरी हो वहाँ छोटा HCL उदाहरण भी है।

## मुख्य बिल्डिंग ब्लॉक

| Term | मतलब |
|---|---|
| **IaC** | Infrastructure as Code: आप infrastructure को हाथ से बनाने की जगह code के ज़रिए manage और provision करते हैं। |
| **HCL** | HashiCorp Configuration Language, वह भाषा जिसमें Terraform की फ़ाइलें (`.tf`) लिखी जाती हैं। |
| **Configuration** | `.tf` फ़ाइलों का वह सेट जो बताता है कि आप कैसा infrastructure चाहते हैं। |
| **Root module** | वह फ़ोल्डर जहाँ आप `terraform` कमांड चलाते हैं। इसकी `.tf` फ़ाइलें मुख्य configuration बनाती हैं। |
| **Block** | HCL की एक इकाई: एक type, वैकल्पिक labels, और `{ }` में body। उदाहरण: `resource`, `variable`, `provider`। |
| **Argument** | block के अंदर `key = value` वाली लाइन, जैसे `cidr_block = "10.0.0.0/16"`। |
| **Attribute** | वह value जो resource बनने के बाद सामने आती है, जैसे `aws_vpc.main.id`। |
| **Expression** | कोई भी चीज़ जो value निकालती है: references, functions, conditionals, loops। |

## Providers

**Provider**: एक plugin जो Terraform को किसी platform की API (AWS, Azure, GCP, Kubernetes, GitHub…) से बात करने देता है। Providers को `terraform init` के दौरान **Terraform Registry** से download किया जाता है।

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

## Resources और data sources

**Resource**: infrastructure का एक हिस्सा जिसे Terraform **बनाता और manage करता है**।

```hcl
resource "aws_vpc" "main" {        # type = aws_vpc, local name = main
  cidr_block = "10.0.0.0/16"
}
```

**Data source**: किसी ऐसी चीज़ की जानकारी **पढ़ता है** जो पहले से मौजूद है। Terraform उसे manage नहीं करता।

```hcl
data "aws_ami" "ubuntu" {
  most_recent = true
  owners      = ["099720109477"]
}
```

## Variables और outputs

| Term | मतलब |
|---|---|
| **Input variable** | configuration का एक parameter, जिसे `variable` से declare किया जाता है। इसे `var.<name>` से पढ़ें। |
| **Local value** | configuration के अंदर निकाली गई एक नामित value, जिसे `locals` से declare किया जाता है। इसे `local.<name>` से पढ़ें। |
| **Output** | वह value जो `apply` के बाद दिखाई जाती है या parent module को दी जाती है, `output` से declare की जाती है। |
| **`.tfvars` file** | वह फ़ाइल जो input variables की values तय करती है, जैसे `terraform.tfvars` या `dev.tfvars`। |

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

| Term | मतलब |
|---|---|
| **State** (`terraform.tfstate`) | एक JSON फ़ाइल जो आपकी configuration को असली resources से जोड़ती है। Terraform इसे आपके code से compare करके तय करता है कि क्या बदलना है। |
| **Backend** | वह जगह जहाँ state रखी जाती है: `local` (default) या remote (S3, Azure Blob, GCS, Terraform Cloud)। |
| **State locking** | दो लोगों को एक ही समय पर `apply` चलाने से रोकता है ताकि state खराब न हो (जैसे S3 के साथ DynamoDB, या S3 native locking)। |
| **Drift** | असली infrastructure और state के बीच का अंतर, जो Terraform के बाहर हाथ से किए गए बदलावों से होता है। |
| **Desired state vs current state** | Desired state = आपका code। Current state = जो असल में चल रहा है। Terraform current को desired के बराबर बनाता है। |

```hcl
terraform {
  backend "s3" {
    bucket = "my-tf-state"
    key    = "dev/terraform.tfstate"
    region = "ap-south-1"
  }
}
```

> state फ़ाइल को कभी हाथ से edit न करें और कभी Git में commit न करें। इसमें secrets हो सकते हैं।

## Modules

**Module**: `.tf` फ़ाइलों का दोबारा इस्तेमाल होने वाला फ़ोल्डर। हर configuration एक module है। जिसे आप चलाते हैं वह **root module** है, और जिन्हें वह call करता है वे **child modules** हैं।

```hcl
module "vpc" {
  source = "./modules/vpc"
  cidr   = "10.0.0.0/16"
}
```

## Workflow कमांड

| Command | क्या करता है |
|---|---|
| `terraform init` | providers और modules download करता है और backend सेट करता है। इसे सबसे पहले चलाएँ। |
| `terraform fmt` | `.tf` फ़ाइलों को standard style में format करता है। |
| `terraform validate` | configuration का syntax और आंतरिक consistency जाँचता है। |
| `terraform plan` | दिखाता है कि Terraform क्या **बनाएगा, बदलेगा या हटाएगा**। कोई बदलाव नहीं करता। |
| `terraform apply` | plan में दिखाए गए बदलाव करता है। |
| `terraform destroy` | configuration द्वारा manage किए जा रहे हर resource को हटा देता है। |
| `terraform output` | output values print करता है। |
| `terraform state list` / `show` | state में मौजूद resources की सूची दिखाता है या उनकी जानकारी देखता है। |
| `terraform import` | किसी मौजूदा resource को Terraform के management में लाता है। |

**Plan के symbols:** `+` बनाना (create), `-` हटाना (destroy), `~` उसी जगह update, `-/+` हटाकर दोबारा बनाना।

## Meta-arguments (किसी भी resource पर काम करते हैं)

| Meta-argument | उद्देश्य |
|---|---|
| `count` | किसी resource की N copies बनाता है। |
| `for_each` | map या set के हर item के लिए एक copy बनाता है। |
| `depends_on` | जब Terraform खुद dependency न समझ पाए तब साफ़ तौर पर dependency तय करता है। |
| `provider` | कोई ख़ास provider configuration (alias) चुनता है। |
| `lifecycle` | व्यवहार बदलता है: `create_before_destroy`, `prevent_destroy`, `ignore_changes`। |

## अन्य ज़रूरी शब्द

| Term | मतलब |
|---|---|
| **Dependency graph** | Terraform resources के बीच के references से एक graph बनाता है, ताकि उसे बनाने का क्रम पता रहे और स्वतंत्र steps एक साथ (parallel) चल सकें। |
| **Idempotency** | code में बिना बदलाव के दोबारा `apply` चलाने पर कोई बदलाव नहीं होता। |
| **Immutable infrastructure** | resources को उसी जगह बदलने की जगह नया बनाकर बदलना। |
| **Provisioner** | resource बनने के बाद उस पर scripts चलाता है (`local-exec`, `remote-exec`)। केवल आख़िरी विकल्प के तौर पर इस्तेमाल करें। |
| **Workspace** | एक ही configuration के लिए अलग-अलग state फ़ाइलें, जैसे `dev`, `staging`, `prod`। |
| **Taint / replace** | किसी resource को जबरन दोबारा बनवाना: `terraform apply -replace=<address>`। |
| **Resource address** | Terraform किसी resource को जिस नाम से पुकारता है, जैसे `aws_vpc.main` या `module.vpc.aws_subnet.public[0]`। |
| **`.terraform/` folder** | download किए गए providers और modules का local cache। इसे commit न करें। |
| **`.terraform.lock.hcl`** | lock फ़ाइल जो provider versions को पिन करती है। इसे **ज़रूर** commit करें। |
| **Terraform Registry** | registry.terraform.io, providers और modules की सार्वजनिक सूची। |
| **Terraform Cloud / HCP Terraform** | HashiCorp की hosted सेवा, जो remote state, remote runs और team workflows के लिए है। |
| **OpenTofu** | Terraform का open-source fork, जो 2023 में HashiCorp द्वारा Terraform का license BSL करने के बाद बना। |
