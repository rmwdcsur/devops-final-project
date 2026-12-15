output "instance_id" {
  description = "EC2 instance ID used by the SSM release step."
  value       = aws_instance.app.id
}

output "public_ip" {
  description = "Public IPv4 address of the deployed app."
  value       = aws_instance.app.public_ip
}

output "app_url" {
  description = "Public URL of the deployed app."
  value       = "http://${aws_instance.app.public_ip}"
}
