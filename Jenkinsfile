pipeline {

    // NOTE: 'bat' steps require a Windows agent. On mixed-platform Jenkins,
    // pin the label explicitly, e.g.: agent { label 'windows' }
    agent any

    environment {
        // Marks CI mode for playwright.config.js (forbidOnly, retries, workers)
        CI = 'true'
        // Pick the .env.<name> baseline (dev | qa | preprod; default qa)
        // ENVIRONMENT = 'qa'
        // Point at the instance under test; override per Jenkins job if needed
        // ORANGEHRM_BASE_URL = 'https://opensource-demo.orangehrmlive.com'
        // ORANGEHRM_USERNAME = 'Admin'
        // ORANGEHRM_PASSWORD = 'admin123'
    }

    options {
        skipDefaultCheckout(true)

        // Prevent simultaneous builds
        disableConcurrentBuilds()

        timestamps()
        timeout(time: 30, unit: 'MINUTES')
    }

    stages {

        stage('Clean Previous Reports') {
            steps {
                bat '''
                    @echo off
                    for %%D in (playwright-report test-results reports allure-results allure-report) do (
                        if exist "%%D" (
                            rmdir /s /q "%%D"
                            if exist "%%D" exit /b 1
                        )
                    )
                '''
                script {
                    // Confirm successful cleanup
                    env.REPORT_CLEANUP_COMPLETE = 'true'
                }
            }
        }

        stage('Checkout') {
            steps {
                // Retrieve code from version control
                checkout scm
            }
        }

        stage('Verify Tools') {
            steps {
                bat 'node --version'
                bat 'npm.cmd --version'
                bat 'git --version'
            }
        }

        stage('Install Dependencies') {
            steps {
                bat 'npm.cmd ci'
            }
        }

        stage('Install Browsers') {
            steps {
                bat 'npx.cmd playwright install chromium'
            }
        }

        stage('Execute Tests') {
            steps {
                script {
                    // Confirm test execution stage started
                    env.TEST_EXECUTION_STARTED = 'true'
                }
                // Full suite; single-tier runs append --grep:
                //   @smoke (critical path) | @sanity (basic checks) | @regression (detailed)
                // e.g. bat 'npx.cmd playwright test --grep @smoke'
                bat 'npx.cmd playwright test'
            }
        }
    }

    post {

        always {

            script {

                // Prevent publishing reports from previous builds
                if (env.REPORT_CLEANUP_COMPLETE == 'true' &&
                    env.TEST_EXECUTION_STARTED == 'true') {

                    // Archive reports and failure evidence
                    archiveArtifacts(
                        artifacts: 'reports/**, test-results/**',
                        allowEmptyArchive: true
                    )

                    // Publish JUnit report (drives Jenkins test-trend graphs)
                    if (fileExists('test-results/junit.xml')) {
                        junit(
                            testResults: 'test-results/junit.xml'
                        )
                    } else {
                        echo 'JUnit results unavailable'
                    }

                    // Publish Playwright HTML report
                    if (fileExists('reports/html/index.html')) {
                        publishHTML(target: [
                            reportDir: 'reports/html',
                            reportFiles: 'index.html',
                            reportName: 'OrangeHRM Playwright Report',
                            keepAll: true,
                            alwaysLinkToLastBuild: true,
                            allowMissing: false
                        ])
                    } else {
                        echo 'Playwright HTML report unavailable'
                    }

                } else {
                    echo 'Report publishing skipped: cleanup failed or tests did not start.'
                }
            }

            echo 'Pipeline execution completed'
        }

        success {
            echo 'OrangeHRM automation execution successful'
        }

        failure {
            echo 'OrangeHRM automation execution failed'
        }

        unstable {
            echo 'Pipeline completed with issues'
        }

        aborted {
            echo 'Pipeline execution aborted'
        }
    }
}