# Testing Tornjak Contributions

This document describes how to test Tornjak changes and container images locally before opening a pull request. For a full Kubernetes deployment, see the [quickstart tutorial](./quickstart/README.md).

## Running unit tests and linters

Run the Go and frontend test suites together with:

```sh
make test
```

To run a single suite, use `make test-go` or `make test-frontend`. Linting is run with:

```sh
make lint
```

## Building container images

Build all images with:

```sh
make images
```

Images can also be built individually with `make image-tornjak-backend`, `make image-tornjak-manager`, and `make image-tornjak-frontend`. By default, images are tagged `tsidentity/<image>:<version>` where the version comes from `version.txt`. The `REPO` and `IMAGE_TAG_PREFIX` variables can override these tags.

## Testing the frontend image

The frontend image can be smoke tested with:

```sh
make smoke-test-frontend
```

This starts the image, waits for it to serve HTTP, and verifies the built React app, the injected `env.js`, and a runtime environment variable. To check it manually:

```sh
docker run --rm -p 3000:3000 \
  -e PORT_FE=3000 \
  -e REACT_APP_API_SERVER_URI=http://localhost:10000 \
  tsidentity/tornjak-frontend:v2.2.0
```

Then open <http://localhost:3000>. All supported environment variables are listed in the [usage document](../USAGE.md#tornjak-frontend).

## Testing the manager image

Start the manager with:

```sh
docker run --rm -p 50000:50000 tsidentity/tornjak-manager:v2.2.0
```

The manager stores its SQLite database inside the container at `./serverlocaldb` and listens on port `50000`. Confirm it is responding with:

```sh
curl http://localhost:50000/manager-api/server/list
```

This should return the (initially empty) list of registered Tornjak backends.

## Testing the backend image

The backend needs access to a running SPIRE server and its Tornjak configuration. Mount the configuration files and the SPIRE server socket, then start the container:

```sh
docker run --rm -p 10000:10000 \
  -v /path/to/spire/config:/run/spire/config:ro \
  -v /path/to/tornjak/config:/run/spire/tornjak-config:ro \
  -v /tmp/spire-server/private:/tmp/spire-server/private \
  tsidentity/tornjak-backend:v2.2.0 \
  --spire-config /run/spire/config/server.conf \
  --tornjak-config /run/spire/tornjak-config/server.conf
```

Check that the API is up:

```sh
curl http://localhost:10000/api/v1/tornjak/serverinfo
```

Configuration options are documented in the [Tornjak server configuration reference](./config-tornjak-server.md).

## End-to-end testing with the quickstart

To test the full deployment, follow the [quickstart tutorial](./quickstart/README.md). It deploys SPIRE and the Tornjak backend in Minikube, and `docs/quickstart/test.sh` automates the same flow. To test locally built images instead of the published ones, load them into Minikube with `minikube image load <image:tag>` and reference those tags in the deployment manifests.
