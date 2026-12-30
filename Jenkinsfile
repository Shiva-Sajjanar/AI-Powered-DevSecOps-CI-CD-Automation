pipeline {
    agent any

    options {
        timestamps()
        disableConcurrentBuilds()
        buildDiscarder(logRotator(numToKeepStr: '10'))
        timeout(time: 30, unit: 'MINUTES')
    }

    environment {
        APP_NAME = 'employee-management'
    }

    stages {

        stage('Checkout') {
            steps {
                echo 'Checking out application source code...'
                checkout scm
            }
        }

        stage('Build') {
            steps {
                echo 'Building Spring Boot application...'
                sh 'mvn -B clean compile'
            }
        }

        stage('Unit Tests') {
            steps {
                echo 'Executing unit tests...'
                sh 'mvn -B test'
            }
            post {
                always {
                    junit testResults: 'target/surefire-reports/*.xml'
                }
            }
        }

        stage('SonarQube Analysis') {
            steps {
                echo 'Performing static code analysis...'

                withSonarQubeEnv('SonarQube-Server') {
                    sh '''
		    mvn -B org.sonarsource.scanner.maven:sonar-maven-plugin:sonar \
		    -Dsonar.projectKey=employee-management \
		    -Dsonar.projectName="Employee Management" \
		    -Dsonar.coverage.jacoco.xmlReportPaths=target/site/jacoco/jacoco.xml
		'''
                }
            }
        }

        stage('Package') {
            steps {
                echo 'Packaging application...'
                sh 'mvn -B package -DskipTests'
                sh 'ls -lh target/*.jar'
            }
        }

        stage('Docker Build') {
            steps {
                echo 'Building Docker image...'

                sh '''
                    docker build --pull \
                    -t ${APP_NAME}:${BUILD_NUMBER} .
                '''
            }
        }

        stage('Trivy Security Scan') {
            steps {
                echo 'Scanning Docker image for vulnerabilities...'

                sh '''
                    trivy image \
                    --timeout 20m \
                    --severity HIGH,CRITICAL \
                    --exit-code 1 \
                    ${APP_NAME}:${BUILD_NUMBER}
                '''
            }
        }

        stage('Docker Hub Push') {
            steps {
                echo 'Pushing Docker image to Docker Hub...'

                withCredentials([usernamePassword(
                    credentialsId: 'dockerhub-creds-clean',
                    usernameVariable: 'DOCKER_USER',
                    passwordVariable: 'DOCKER_PASS'
                )]) {
                    sh '''
                        echo "$DOCKER_PASS" | docker login -u "$DOCKER_USER" --password-stdin

                        docker tag ${APP_NAME}:${BUILD_NUMBER} sajjanar/employee-management:${BUILD_NUMBER}
                        docker tag ${APP_NAME}:${BUILD_NUMBER} sajjanar/employee-management:latest

                        docker push sajjanar/employee-management:${BUILD_NUMBER}
                        docker push sajjanar/employee-management:latest

                        docker logout
                    '''
                }
            }
        }

                stage('Kubernetes Deploy') {
            steps {
                echo 'Deploying application to Minikube Kubernetes...'
                echo 'Checking Kubernetes token length...'
                withCredentials([string(
                    credentialsId: 'k8s-jenkins-token-new',
                    variable: 'K8S_TOKEN'
                )]) {
                    sh '''
                        printf 'Jenkins token length: '
                        printf '%s' "$K8S_TOKEN" | wc -c
                        echo "Checking Kubernetes identity..."
                        kubectl \
                        --server=https://127.0.0.1:64083 \
                        --certificate-authority=/var/lib/jenkins/minikube-ca.crt \
                        --token="$K8S_TOKEN" \
                        auth whoami

                        kubectl \
                        --server=https://127.0.0.1:64083 \
                        --certificate-authority=/var/lib/jenkins/minikube-ca.crt \
                        --token="$K8S_TOKEN" \
                        --namespace=devsecops \
                        get deployment employee-management

                        kubectl \
                        --server=https://127.0.0.1:64083 \
                        --certificate-authority=/var/lib/jenkins/minikube-ca.crt \
                        --token="$K8S_TOKEN" \
                        --namespace=devsecops \
                        set image deployment/employee-management \
                        employee-management=sajjanar/employee-management:${BUILD_NUMBER}

                        kubectl \
                        --server=https://127.0.0.1:64083 \
                        --certificate-authority=/var/lib/jenkins/minikube-ca.crt \
                        --token="$K8S_TOKEN" \
                        --namespace=devsecops \
                        rollout status deployment/employee-management \
                        --timeout=180s
                    '''
                }
            }
        }
    }

    post {
        success {
            echo 'CI pipeline completed successfully.'
        }

        failure {
            echo 'CI pipeline failed. Check the console output.'
        }

        always {
            echo 'Pipeline execution finished.'
        }
    }
}
