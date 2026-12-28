ARG CLI_IMAGE
FROM ${CLI_IMAGE} AS cli

FROM uselagoon/nginx-drupal:${LAGOON_IMAGES_RELEASE_TAG}

COPY --from=cli /app /app

# Following COPY blocks are taken from the nginx.dockerfile in the dpl-web repo.
# They are used to add custom nginx configuration to the image.
# TODO: Find a better way of NOT duplicating this code.
COPY lagoon/conf/nginx/metrics /app/cms/web/_metrics

# NB: pass the directory (not a *.conf glob) to fix-permissions — the script
# only operates on its first argument, so a glob would silently fix just one
# file and leave the rest non-group-writable, which breaks Lagoon's startup
# env-var substitution and crashes nginx.
COPY lagoon/conf/nginx/*.conf /etc/nginx/conf.d/drupal/
RUN fix-permissions /etc/nginx/conf.d/drupal/

COPY lagoon/conf/nginx/bot-protection/*.conf /etc/nginx/conf.d/
RUN fix-permissions /etc/nginx/conf.d/

# Define where the Drupal Root is located
ENV WEBROOT=cms/web

# App lives in /app/cms, so its Composer bin dir must be on PATH for drush and
# other vendored binaries (the base image only adds /app/vendor/bin).
ENV PATH=/app/cms/vendor/bin:$PATH
