variable "aws_region" {
  description = "AWS region to deploy into."
  type        = string
}

variable "project_name" {
  description = "Prefix used for names and SSM parameter paths."
  type        = string
  default     = "powerterm-web"
}

variable "instance_type" {
  description = "EC2 instance type."
  type        = string
  default     = "t3.micro"
}

variable "api_url" {
  description = "Base URL for the existing medical API."
  type        = string
  default     = "http://192.168.1.209"
}

variable "mock_directory_api" {
  description = "Use synthetic member and doctor directory responses."
  type        = bool
  default     = true
}

variable "ec2_instance_profile_name" {
  description = "Name of an existing Learner Lab instance profile for EC2 Systems Manager access."
  type        = string
}

variable "db_password" {
  description = "Application database password stored in SSM Parameter Store."
  type        = string
  sensitive   = true
}

variable "session_secret" {
  description = "Express session secret stored in SSM Parameter Store."
  type        = string
  sensitive   = true

  validation {
    condition     = length(var.session_secret) >= 32
    error_message = "session_secret must contain at least 32 characters."
  }
}
