#!/bin/bash
echo "🚀 Démarrage InnoDeploy OpenStack..."

# Activer OpenStack
source /opt/stack/devstack/openrc admin admin

# Réseau br-ex
sudo ip link set br-ex up
sudo ip addr add 172.24.4.1/24 dev br-ex 2>/dev/null || true
sudo ip route add 172.24.4.0/24 dev br-ex 2>/dev/null || true

# NAT et forwarding
sudo sysctl -w net.ipv4.ip_forward=1
sudo iptables -I FORWARD 1 -i br-ex -j ACCEPT
sudo iptables -I FORWARD 2 -o br-ex -j ACCEPT
sudo iptables -t nat -I POSTROUTING 1 -s 172.24.4.0/24 -o wlo1 -j MASQUERADE

# Vérifier la VM
ping -c 1 172.24.4.51 > /dev/null 2>&1 && \
  echo "✅ VM accessible sur 172.24.4.51" || \
  echo "❌ VM inaccessible - vérifier OpenStack"

echo "✅ Frontend : http://172.24.4.51"
echo "✅ Backend  : http://172.24.4.51:3000/health"
