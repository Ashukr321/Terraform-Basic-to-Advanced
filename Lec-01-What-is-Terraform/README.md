# What is Terraform?

## Whiteboard notes

Text copied from the class whiteboard:

**Terraform (IaC)**

- Terraform was first introduced in July 2014, which supported AWS & DigitalOcean at that time.
- Invented by Mitchell Hashimoto.
- Written in Go language.
- Terraform is useful in case of multi-cloud and hybrid cloud → OpenStack (Heat) + AWS.
- Terraform uses HashiCorp Configuration Language (HCL). It is similar to JSON, but easy and human readable: `key = value`.

**IaC?**
Infrastructure as Code (IaC) is the managing and provisioning of infrastructure through code instead of through a manual process.

**There are two ways to approach IaC**
1. Imperative (e.g. CloudFormation)
2. Declarative (e.g. Terraform)

- **Imperative** approach defines the specific commands needed to achieve the desired configuration, and those commands then need to be executed in the correct order. Example of imperative code: ① create VPC → ② create Subnet.
- **Declarative** approach defines the desired state of the system, including what resources you need and any properties they should have, and an IaC tool will configure it for you.

**Each cloud has its own tool**
- AWS → CloudFormation
- Azure → ARM Template
- Google Cloud → Deployment Manager
- One tool for all of them → **Terraform**

## Terraform (IaC)

- First released in **July 2014**. At launch it supported **AWS** and **DigitalOcean**.
- Created by **Mitchell Hashimoto** (co-founder of HashiCorp).
- Written in **Go**.
- Useful for **multi-cloud** and **hybrid cloud** setups, for example OpenStack (with Heat) together with AWS.
- Uses the **HashiCorp Configuration Language (HCL)**. It is similar to JSON but simpler and easier for people to read. It is built from `key = value` pairs.

```hcl
resource "aws_vpc" "main" {
  cidr_block = "10.0.0.0/16"   # key = value
}
```

## What is IaC?

**Infrastructure as Code (IaC)** means managing and provisioning infrastructure through **code** instead of a **manual process**, such as clicking through a cloud console.

## Two ways to approach IaC

| | 1. Imperative | 2. Declarative |
|---|---|---|
| You describe | **How**: the exact commands, step by step | **What**: the end state you want |
| Order | You must run the commands in the correct order | The tool works out the order |
| Example | Scripts / CLI commands (e.g. `aws ec2 create-vpc ...`, then `create-subnet ...`) | **Terraform** |

### Imperative

The imperative approach lists the specific commands needed to reach the desired configuration. Those commands must then be run **in the correct order**.

Example on the board, written as imperative code:
1. Create a VPC
2. Create a subnet inside it. This only works after step 1.

### Declarative

The declarative approach describes the **desired state of the system**: which resources you need and what properties they should have. The **IaC tool then configures it for you**.

> Note: on the board, CloudFormation is written under *Imperative*. CloudFormation templates are actually **declarative**. The real difference between CloudFormation and Terraform is that CloudFormation works only on AWS, while Terraform works across many clouds (see below).

## Why Terraform? One tool for every cloud

Each cloud has its own IaC tool:

| Cloud | Native IaC tool |
|---|---|
| AWS | CloudFormation |
| Azure | ARM Templates |
| Google Cloud | Deployment Manager |
| OpenStack | Heat |

Learning a different tool for every provider is costly. **Terraform replaces all of them with one tool and one language (HCL).**

## Quick revision

- Terraform = an open-source IaC tool from HashiCorp, written in Go, released in 2014.
- IaC = infrastructure managed through code, not by hand.
- Imperative = *how* (steps in order). Declarative = *what* (the end state). Terraform is declarative.
- Terraform is cloud-agnostic, so it fits multi-cloud and hybrid-cloud setups.
