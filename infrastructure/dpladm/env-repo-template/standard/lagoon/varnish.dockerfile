FROM uselagoon/varnish-6:26.12.1

COPY lagoon/varnish/default.vcl /etc/varnish/default.vcl

USER 1000

